<?php

namespace App\Models;

use App\Enums\EstadoUnidad;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['modelo_id', 'imei', 'costo', 'precio', 'estado'])]
class Unidad extends Model
{
    use HasFactory;

    /**
     * The English inflector would guess "unidads"; the table is Spanish.
     *
     * @var string
     */
    protected $table = 'unidades';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'costo' => 'decimal:2',
            'precio' => 'decimal:2',
            'estado' => EstadoUnidad::class,
        ];
    }

    /**
     * @return BelongsTo<Modelo, $this>
     */
    public function modelo(): BelongsTo
    {
        return $this->belongsTo(Modelo::class);
    }

    public function estaDisponible(): bool
    {
        return $this->estado === EstadoUnidad::Disponible;
    }
}
