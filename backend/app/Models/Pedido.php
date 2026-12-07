<?php

namespace App\Models;

use App\Enums\EstadoPedido;
use App\Enums\TipoEntrega;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'numero',
    'token',
    'cliente_nombre',
    'cliente_telefono',
    'cliente_email',
    'entrega',
    'direccion',
    'total',
    'estado',
    'metodo_pago',
    'referencia_pago',
    'pagado_en',
    'entregado_en',
])]
class Pedido extends Model
{
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'entrega' => TipoEntrega::class,
            'estado' => EstadoPedido::class,
            'total' => 'decimal:2',
            'pagado_en' => 'datetime',
            'entregado_en' => 'datetime',
        ];
    }

    /**
     * @return HasMany<PedidoItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(PedidoItem::class);
    }
}
