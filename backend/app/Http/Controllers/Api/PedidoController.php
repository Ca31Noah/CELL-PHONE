<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoPedido;
use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Http\Resources\PedidoResource;
use App\Models\Pedido;
use App\Models\Unidad;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PedidoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $perPage = max(1, min(100, $request->integer('per_page', 20)));

        $pedidos = Pedido::query()
            ->withCount('items')
            ->when(
                $request->filled('estado'),
                fn ($query) => $query->where('estado', $request->string('estado')->toString()),
            )
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('numero', 'like', "%{$search}%")
                        ->orWhere('cliente_nombre', 'like', "%{$search}%")
                        ->orWhere('cliente_telefono', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate($perPage);

        return PedidoResource::collection($pedidos)->response();
    }

    public function show(Pedido $pedido): PedidoResource
    {
        return PedidoResource::make(
            $pedido->load('items.unidad.modelo')->loadCount('items'),
        );
    }

    public function entregar(Pedido $pedido): PedidoResource
    {
        if ($pedido->estado !== EstadoPedido::Pagado) {
            throw ValidationException::withMessages([
                'pedido' => 'Solo se pueden entregar pedidos pagados.',
            ]);
        }

        $pedido->update([
            'estado' => EstadoPedido::Entregado,
            'entregado_en' => now(),
        ]);

        return PedidoResource::make(
            $pedido->load('items.unidad.modelo')->loadCount('items'),
        );
    }

    public function cancelar(Pedido $pedido): PedidoResource
    {
        $pedido = DB::transaction(function () use ($pedido): Pedido {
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

        return PedidoResource::make(
            $pedido->load('items.unidad.modelo')->loadCount('items'),
        );
    }
}
