<?php

namespace App\Http\Resources;

use App\Models\Pedido;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Customer-facing order: reachable only through its secret token.
 *
 * @mixin Pedido
 */
class PedidoPublicoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'numero' => $this->numero,
            'token' => $this->token,
            'estado' => $this->estado->value,
            'estado_label' => $this->estado->label(),
            'entrega' => $this->entrega->value,
            'entrega_label' => $this->entrega->label(),
            'direccion' => $this->direccion,
            'cliente' => [
                'nombre' => $this->cliente_nombre,
                'telefono' => $this->cliente_telefono,
                'email' => $this->cliente_email,
            ],
            'total' => $this->total,
            'metodo_pago' => $this->metodo_pago,
            'referencia_pago' => $this->referencia_pago,
            'pagado_en' => $this->pagado_en?->toIso8601String(),
            'creado_en' => $this->created_at?->toIso8601String(),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'precio' => $item->precio,
                'unidad' => [
                    'imei' => $item->unidad->imei,
                    'modelo' => $item->unidad->modelo
                        ? "{$item->unidad->modelo->marca} {$item->unidad->modelo->nombre}"
                        : null,
                ],
            ])->values()),
        ];
    }
}
