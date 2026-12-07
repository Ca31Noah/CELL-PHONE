<?php

namespace App\Http\Resources;

use App\Models\Pedido;
use Illuminate\Http\Request;

/**
 * Admin view of an order: adds the internal id and fulfilment timestamps.
 *
 * @mixin Pedido
 */
class PedidoResource extends PedidoPublicoResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'id' => $this->id,
            'entregado_en' => $this->entregado_en?->toIso8601String(),
            'items_count' => $this->whenCounted('items'),
        ];
    }
}
