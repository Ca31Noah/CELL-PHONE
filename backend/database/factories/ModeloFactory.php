<?php

namespace Database\Factories;

use App\Models\Modelo;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Modelo>
 */
class ModeloFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'marca' => fake()->randomElement(['Samsung', 'Apple', 'Xiaomi', 'Motorola', 'Tecno', 'Infinix']),
            'nombre' => fake()->unique()->bothify('Modelo ###'),
        ];
    }
}
