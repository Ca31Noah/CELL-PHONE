<?php

namespace App\Http\Resources;

use App\Models\Modelo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Modelo
 */
class CatalogoModeloDetalleResource extends JsonResource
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
            'disponibles' => $this->unidades->count(),
            'precio_desde' => $this->unidades->min('precio'),
            'precio_hasta' => $this->unidades->max('precio'),
            'fotos' => ModeloFotoResource::collection($this->fotos),
        ];
    }
}
