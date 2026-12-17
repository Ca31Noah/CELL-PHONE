<?php

namespace Database\Factories;

use App\Models\Modelo;
use App\Models\ModeloFoto;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ModeloFoto>
 */
class ModeloFotoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'modelo_id' => Modelo::factory(),
            'path' => 'modelos/'.fake()->uuid().'.jpg',
            'orden' => 0,
        ];
    }
}
