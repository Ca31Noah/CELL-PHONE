<?php

namespace App\Http\Resources;

use App\Models\Pago;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Pago
 */
class PagoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'metodo' => $this->metodo->value,
            'metodo_label' => $this->metodo->label(),
            'monto' => $this->monto,
            'referencia' => $this->referencia,
        ];
    }
}
