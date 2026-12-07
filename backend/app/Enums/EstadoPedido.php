<?php

namespace App\Enums;

enum EstadoPedido: string
{
    case Pendiente = 'pendiente';
    case Pagado = 'pagado';
    case Cancelado = 'cancelado';
    case Entregado = 'entregado';

    public function label(): string
    {
        return match ($this) {
            self::Pendiente => 'Pendiente de pago',
            self::Pagado => 'Pagado',
            self::Cancelado => 'Cancelado',
            self::Entregado => 'Entregado',
        };
    }
}
