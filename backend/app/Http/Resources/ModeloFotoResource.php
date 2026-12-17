<?php

namespace App\Http\Resources;

use App\Models\ModeloFoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ModeloFoto
 */
class ModeloFotoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'modelo_id' => $this->modelo_id,
            'url' => $this->url(),
            'orden' => $this->orden,
        ];
    }
}
