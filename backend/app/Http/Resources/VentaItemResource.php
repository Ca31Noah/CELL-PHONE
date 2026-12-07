<?php

namespace App\Http\Resources;

use App\Models\VentaItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin VentaItem
 */
class VentaItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'precio' => $this->precio,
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
