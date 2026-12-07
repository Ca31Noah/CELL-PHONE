<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Vendedor = 'vendedor';
    case Cajero = 'cajero';

    /**
     * Labels for the UI. Kept here so new roles surface in one place.
     */
    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrador',
            self::Vendedor => 'Vendedor',
            self::Cajero => 'Cajero',
        };
    }
}
