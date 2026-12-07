<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreVentaRequest;
use App\Http\Resources\VentaResource;
use App\Models\Unidad;
use App\Models\Venta;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VentaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $perPage = max(1, min(100, $request->integer('per_page', 20)));

        $ventas = Venta::query()
            ->with('user:id,name')
            ->withCount('items')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('numero', 'like', "%{$search}%")
                        ->orWhereHas(
                            'items.unidad',
                            fn ($unidad) => $unidad->where('imei', 'like', "%{$search}%"),
                        );
                });
            })
            ->latest('fecha')
            ->paginate($perPage);

        return VentaResource::collection($ventas)->response();
    }

    public function store(StoreVentaRequest $request): JsonResponse
    {
        $user = $request->user();

        $venta = DB::transaction(function () use ($request, $user): Venta {
            $ids = $request->input('unidad_ids');

            /** @var Collection<int, Unidad> $unidades */
            $unidades = Unidad::query()
                ->whereIn('id', $ids)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $hayNoDisponibles = $unidades->contains(
                fn (Unidad $unidad): bool => ! $unidad->estaDisponible(),
            );

            if ($unidades->count() !== count($ids) || $hayNoDisponibles) {
                throw ValidationException::withMessages([
                    'unidad_ids' => 'Uno de los equipos ya no está disponible.',
                ]);
            }

            $totalCents = $unidades->sum(
                fn (Unidad $unidad): int => (int) round((float) $unidad->precio * 100),
            );
            $pagadoCents = collect($request->input('pagos'))->sum(
                fn (array $pago): int => (int) round((float) $pago['monto'] * 100),
            );

            // The request already checked this, but a price may have changed
            // between validation and the lock; the transaction is the source of truth.
            if ($pagadoCents !== $totalCents) {
                throw ValidationException::withMessages([
                    'pagos' => 'Los pagos deben cubrir exactamente el total de la venta.',
                ]);
            }

            $venta = Venta::create([
                'user_id' => $user->id,
                'total' => $totalCents / 100,
                'fecha' => now(),
            ]);

            foreach ($ids as $unidadId) {
                $unidad = $unidades->get($unidadId);

                $venta->items()->create([
                    'unidad_id' => $unidad->id,
                    'precio' => $unidad->precio,
                ]);

                $unidad->update(['estado' => EstadoUnidad::Vendido]);
            }

            foreach ($request->input('pagos') as $pago) {
                $venta->pagos()->create([
                    'metodo' => $pago['metodo'],
                    'monto' => $pago['monto'],
                    'referencia' => $pago['referencia'] ?? null,
                ]);
            }

            $venta->update(['numero' => sprintf('V-%06d', $venta->id)]);

            return $venta;
        });

        return VentaResource::make(
            $venta->load(['user', 'items.unidad.modelo', 'pagos'])->loadCount('items'),
        )
            ->response()
            ->setStatusCode(201);
    }

    public function show(Venta $venta): VentaResource
    {
        return VentaResource::make(
            $venta
                ->load(['user', 'items.unidad.modelo', 'pagos', 'devoluciones.unidad.modelo'])
                ->loadCount('items'),
        );
    }
}
