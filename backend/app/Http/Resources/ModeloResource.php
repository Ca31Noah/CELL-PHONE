<?php

namespace App\Http\Resources;

use App\Models\Modelo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Modelo
 */
class ModeloResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'marca' => $this->marca,
            'nombre' => $this->nombre,
            'nombre_completo' => $this->nombreCompleto(),
            'unidades_count' => $this->whenCounted('unidades'),
            'fotos' => ModeloFotoResource::collection($this->whenLoaded('fotos')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
