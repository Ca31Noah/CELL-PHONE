<?php

namespace App\Http\Resources;

use App\Models\Devolucion;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Devolucion
 */
class DevolucionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'motivo' => $this->motivo,
            'fecha' => $this->fecha?->toIso8601String(),
            'unidad' => $this->whenLoaded('unidad', fn () => [
                'id' => $this->unidad->id,
                'imei' => $this->unidad->imei,
                'modelo' => $this->unidad->modelo
                    ? "{$this->unidad->modelo->marca} {$this->unidad->modelo->nombre}"
                    : null,
            ]),
        ];
    }
}
