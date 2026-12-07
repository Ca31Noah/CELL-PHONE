<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreDevolucionRequest;
use App\Http\Resources\DevolucionResource;
use App\Models\Devolucion;
use App\Models\Unidad;
use App\Models\Venta;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DevolucionController extends Controller
{
    public function store(StoreDevolucionRequest $request, Venta $venta): JsonResponse
    {
        $devolucion = DB::transaction(function () use ($request, $venta): Devolucion {
            $unidadId = $request->integer('unidad_id');

            $perteneceALaVenta = $venta->items()->where('unidad_id', $unidadId)->exists();

            if (! $perteneceALaVenta) {
                throw ValidationException::withMessages([
                    'unidad_id' => 'El equipo no pertenece a esta venta.',
                ]);
            }

            $unidad = Unidad::query()->lockForUpdate()->findOrFail($unidadId);

            if (Devolucion::query()->where('unidad_id', $unidad->id)->exists()) {
                throw ValidationException::withMessages([
                    'unidad_id' => 'Ese equipo ya fue devuelto.',
                ]);
            }

            if ($unidad->estado !== EstadoUnidad::Vendido) {
                throw ValidationException::withMessages([
                    'unidad_id' => 'Solo se pueden devolver equipos vendidos.',
                ]);
            }

            // Never back to sellable stock: a returned unit is defective for good.
            $unidad->update(['estado' => EstadoUnidad::Defectuoso]);

            return $venta->devoluciones()->create([
                'unidad_id' => $unidad->id,
                'motivo' => $request->string('motivo')->toString(),
                'fecha' => now(),
            ]);
        });

        return DevolucionResource::make($devolucion->load('unidad.modelo'))
            ->response()
            ->setStatusCode(201);
    }
}
