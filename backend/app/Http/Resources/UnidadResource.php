<?php

namespace App\Http\Resources;

use App\Models\Unidad;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Unidad
 */
class UnidadResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'imei' => $this->imei,
            'estado' => $this->estado->value,
            'estado_label' => $this->estado->label(),
            'costo' => $this->costo,
            'precio' => $this->precio,
            'modelo' => $this->whenLoaded('modelo', fn () => ModeloResource::make($this->modelo)),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
