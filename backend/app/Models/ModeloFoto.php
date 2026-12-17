<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

#[Fillable(['modelo_id', 'path', 'orden'])]
class ModeloFoto extends Model
{
    use HasFactory;

    /**
     * The English inflector would guess "modelo_fotos"; the table is Spanish.
     *
     * @var string
     */
    protected $table = 'modelo_fotos';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'orden' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Modelo, $this>
     */
    public function modelo(): BelongsTo
    {
        return $this->belongsTo(Modelo::class);
    }

    public function url(): string
    {
        return Storage::disk('public')->url($this->path);
    }
}
