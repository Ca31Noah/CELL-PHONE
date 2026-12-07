<?php

namespace App\Enums;

enum EstadoUnidad: string
{
    case Disponible = 'disponible';
    case Vendido = 'vendido';
    case Defectuoso = 'defectuoso';

    /**
     * Human label for the UI, kept next to the values so a new state shows up
     * in a single place.
     */
    public function label(): string
    {
        return match ($this) {
            self::Disponible => 'Disponible',
            self::Vendido => 'Vendido',
            self::Defectuoso => 'Defectuoso',
        };
    }
}
