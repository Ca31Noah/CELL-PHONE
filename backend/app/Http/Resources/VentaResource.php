<?php

namespace App\Http\Resources;

use App\Models\Venta;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Venta
 */
class VentaResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'numero' => $this->numero,
            'fecha' => $this->fecha?->toIso8601String(),
            'total' => $this->total,
            'vendedor' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
            'items_count' => $this->whenCounted('items'),
            'items' => VentaItemResource::collection($this->whenLoaded('items')),
            'pagos' => PagoResource::collection($this->whenLoaded('pagos')),
            'devoluciones' => DevolucionResource::collection($this->whenLoaded('devoluciones')),
        ];
    }
}
