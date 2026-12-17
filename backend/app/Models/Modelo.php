<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['marca', 'nombre'])]
class Modelo extends Model
{
    use HasFactory;

    /**
     * @return HasMany<Unidad, $this>
     */
    public function unidades(): HasMany
    {
        return $this->hasMany(Unidad::class);
    }

    /**
     * @return HasMany<ModeloFoto, $this>
     */
    public function fotos(): HasMany
    {
        return $this->hasMany(ModeloFoto::class)->orderBy('orden')->orderBy('id');
    }

    public function nombreCompleto(): string
    {
        return "{$this->marca} {$this->nombre}";
    }
}
