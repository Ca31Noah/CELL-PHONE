<?php

namespace App\Enums;

enum TipoEntrega: string
{
    case Retiro = 'retiro';
    case Envio = 'envio';

    public function label(): string
    {
        return match ($this) {
            self::Retiro => 'Retiro en el local',
            self::Envio => 'Envío a domicilio',
        };
    }
}
