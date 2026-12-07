<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreUnidadRequest;
use App\Http\Requests\Api\UpdateUnidadRequest;
use App\Http\Resources\UnidadResource;
use App\Models\Unidad;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class UnidadController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Unidad::query()->with('modelo');

        if ($imei = trim((string) $request->query('imei', ''))) {
            $query->where('imei', $imei);
        }

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($query) use ($search): void {
                $query->where('imei', 'like', "%{$search}%")
                    ->orWhereHas('modelo', function ($query) use ($search): void {
                        $query->where('marca', 'like', "%{$search}%")
                            ->orWhere('nombre', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('estado')) {
            $query->where('estado', $request->string('estado')->toString());
        }

        if ($request->filled('modelo_id')) {
            $query->where('modelo_id', $request->integer('modelo_id'));
        }

        $perPage = max(1, min(100, $request->integer('per_page', 20)));
        $unidades = $query->latest()->paginate($perPage);

        return UnidadResource::collection($unidades)
            ->additional(['resumen' => $this->resumen()])
            ->response();
    }

    public function store(StoreUnidadRequest $request): JsonResponse
    {
        $unidad = Unidad::create([
            ...$request->validated(),
            'estado' => EstadoUnidad::Disponible,
        ]);

        return UnidadResource::make($unidad->load('modelo'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Unidad $unidad): UnidadResource
    {
        return UnidadResource::make($unidad->load('modelo'));
    }

    public function porImei(string $imei): UnidadResource
    {
        $normalizado = preg_replace('/[\s-]+/', '', $imei);

        $unidad = Unidad::query()
            ->with('modelo')
            ->where('imei', $normalizado)
            ->firstOrFail();

        return UnidadResource::make($unidad);
    }

    public function update(UpdateUnidadRequest $request, Unidad $unidad): UnidadResource
    {
        $this->assertDisponible($unidad);

        $unidad->update($request->validated());

        return UnidadResource::make($unidad->load('modelo'));
    }

    public function destroy(Unidad $unidad): Response
    {
        $this->assertDisponible($unidad);

        $unidad->delete();

        return response()->noContent();
    }

    /**
     * Only units still in stock may change: a sold or defective unit is
     * historical evidence for its sale and must stay untouched.
     */
    private function assertDisponible(Unidad $unidad): void
    {
        if (! $unidad->estaDisponible()) {
            throw ValidationException::withMessages([
                'unidad' => 'Solo se pueden modificar equipos disponibles.',
            ]);
        }
    }

    /**
     * @return array<string, int>
     */
    private function resumen(): array
    {
        $conteo = Unidad::query()
            ->selectRaw('estado, count(*) as total')
            ->groupBy('estado')
            ->pluck('total', 'estado');

        $disponibles = (int) ($conteo[EstadoUnidad::Disponible->value] ?? 0);
        $reservados = (int) ($conteo[EstadoUnidad::Reservado->value] ?? 0);
        $vendidos = (int) ($conteo[EstadoUnidad::Vendido->value] ?? 0);
        $defectuosos = (int) ($conteo[EstadoUnidad::Defectuoso->value] ?? 0);

        return [
            'disponibles' => $disponibles,
            'reservados' => $reservados,
            'vendidos' => $vendidos,
            'defectuosos' => $defectuosos,
            'total' => $disponibles + $reservados + $vendidos + $defectuosos,
        ];
    }
}
