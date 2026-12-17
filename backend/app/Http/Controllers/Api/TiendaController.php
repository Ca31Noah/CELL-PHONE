<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoPedido;
use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StorePedidoRequest;
use App\Http\Resources\CatalogoModeloDetalleResource;
use App\Http\Resources\CatalogoModeloResource;
use App\Http\Resources\PedidoPublicoResource;
use App\Models\Modelo;
use App\Models\Pedido;
use App\Models\Unidad;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class TiendaController extends Controller
{
    public function catalogo(): AnonymousResourceCollection
    {
        $modelos = Modelo::query()
            ->whereHas(
                'unidades',
                fn ($query) => $query->where('estado', EstadoUnidad::Disponible->value),
            )
            ->with([
                'fotos',
                'unidades' => fn ($query) => $query
                    ->where('estado', EstadoUnidad::Disponible->value)
                    ->select('id', 'modelo_id', 'precio'),
            ])
            ->orderBy('marca')
            ->orderBy('nombre')
            ->get();

        return CatalogoModeloResource::collection($modelos);
    }

    public function modelo(Modelo $modelo): CatalogoModeloDetalleResource
    {
        $modelo->load([
            'fotos',
            'unidades' => fn ($query) => $query
                ->where('estado', EstadoUnidad::Disponible->value)
                ->select('id', 'modelo_id', 'precio'),
        ]);

        return CatalogoModeloDetalleResource::make($modelo);
    }

    public function crearPedido(StorePedidoRequest $request): JsonResponse
    {
        $pedido = DB::transaction(function () use ($request): Pedido {
            $pedido = Pedido::create([
                'token' => (string) Str::uuid(),
                'cliente_nombre' => $request->input('cliente.nombre'),
                'cliente_telefono' => $request->input('cliente.telefono'),
                'cliente_email' => $request->input('cliente.email'),
                'entrega' => $request->input('entrega'),
                'direccion' => $request->input('direccion'),
                'total' => 0,
                'estado' => EstadoPedido::Pendiente,
            ]);

            $totalCents = 0;

            foreach ($request->input('items') as $item) {
                $modelo = Modelo::findOrFail($item['modelo_id']);
                $cantidad = (int) $item['cantidad'];

                // Reserve the cheapest available units of that model.
                $unidades = Unidad::query()
                    ->where('modelo_id', $modelo->id)
                    ->where('estado', EstadoUnidad::Disponible)
                    ->orderBy('precio')
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->limit($cantidad)
                    ->get();

                if ($unidades->count() < $cantidad) {
                    throw ValidationException::withMessages([
                        'items' => "No hay stock suficiente de {$modelo->nombreCompleto()}.",
                    ]);
                }

                foreach ($unidades as $unidad) {
                    $unidad->update(['estado' => EstadoUnidad::Reservado]);

                    $pedido->items()->create([
                        'unidad_id' => $unidad->id,
                        'precio' => $unidad->precio,
                    ]);

                    $totalCents += (int) round((float) $unidad->precio * 100);
                }
            }

            $pedido->update([
                'total' => $totalCents / 100,
                'numero' => sprintf('P-%06d', $pedido->id),
            ]);

            return $pedido;
        });

        return PedidoPublicoResource::make($pedido->load('items.unidad.modelo'))
            ->response()
            ->setStatusCode(201);
    }

    public function verPedido(Pedido $pedido): PedidoPublicoResource
    {
        return PedidoPublicoResource::make($pedido->load('items.unidad.modelo'));
    }

    /**
     * Stand-in for the MercadoPago confirmation until real credentials exist.
     */
    public function pagarSimulado(Pedido $pedido): PedidoPublicoResource
    {
        $pedido = DB::transaction(function () use ($pedido): Pedido {
            $pedido = Pedido::query()->lockForUpdate()->findOrFail($pedido->id);

            if ($pedido->estado !== EstadoPedido::Pendiente) {
                throw ValidationException::withMessages([
                    'pedido' => 'El pedido no está pendiente de pago.',
                ]);
            }

            $unidades = Unidad::query()
                ->whereIn('id', $pedido->items()->pluck('unidad_id'))
                ->lockForUpdate()
                ->get();

            if ($unidades->contains(fn (Unidad $unidad) => $unidad->estado !== EstadoUnidad::Reservado)) {
                throw ValidationException::withMessages([
                    'pedido' => 'Las unidades del pedido ya no están disponibles.',
                ]);
            }

            foreach ($unidades as $unidad) {
                $unidad->update(['estado' => EstadoUnidad::Vendido]);
            }

            $pedido->update([
                'estado' => EstadoPedido::Pagado,
                'metodo_pago' => 'simulado',
                'referencia_pago' => 'SIM-'.Str::upper(Str::random(8)),
                'pagado_en' => now(),
            ]);

            return $pedido;
        });

        return PedidoPublicoResource::make($pedido->load('items.unidad.modelo'));
    }

    public function cancelar(Pedido $pedido): PedidoPublicoResource
    {
        $pedido = $this->cancelarPedido($pedido);

        return PedidoPublicoResource::make($pedido->load('items.unidad.modelo'));
    }

    /**
     * A pending order releases its reserved units when cancelled.
     */
    private function cancelarPedido(Pedido $pedido): Pedido
    {
        return DB::transaction(function () use ($pedido): Pedido {
            $pedido = Pedido::query()->lockForUpdate()->findOrFail($pedido->id);

            if ($pedido->estado !== EstadoPedido::Pendiente) {
                throw ValidationException::withMessages([
                    'pedido' => 'Solo se puede cancelar un pedido pendiente de pago.',
                ]);
            }

            Unidad::query()
                ->whereIn('id', $pedido->items()->pluck('unidad_id'))
                ->where('estado', EstadoUnidad::Reservado)
                ->update(['estado' => EstadoUnidad::Disponible]);

            $pedido->update(['estado' => EstadoPedido::Cancelado]);

            return $pedido;
        });
    }
}
