<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreModeloRequest;
use App\Http\Requests\Api\UpdateModeloRequest;
use App\Http\Resources\ModeloResource;
use App\Models\Modelo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class ModeloController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $search = trim((string) $request->query('search', ''));

        $modelos = Modelo::query()
            ->withCount('unidades')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('marca', 'like', "%{$search}%")
                        ->orWhere('nombre', 'like', "%{$search}%");
                });
            })
            ->orderBy('marca')
            ->orderBy('nombre')
            ->get();

        return ModeloResource::collection($modelos);
    }

    public function store(StoreModeloRequest $request): JsonResponse
    {
        $modelo = Modelo::create($request->validated());

        return ModeloResource::make($modelo->loadCount('unidades'))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateModeloRequest $request, Modelo $modelo): ModeloResource
    {
        $modelo->update($request->validated());

        return ModeloResource::make($modelo->loadCount('unidades'));
    }

    public function destroy(Modelo $modelo): Response
    {
        if ($modelo->unidades()->exists()) {
            throw ValidationException::withMessages([
                'modelo' => 'El modelo tiene equipos registrados y no se puede eliminar.',
            ]);
        }

        $modelo->delete();

        return response()->noContent();
    }
}
