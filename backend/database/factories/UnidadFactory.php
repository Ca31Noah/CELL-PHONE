<?php

namespace Database\Factories;

use App\Enums\EstadoUnidad;
use App\Models\Modelo;
use App\Models\Unidad;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Unidad>
 */
class UnidadFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $costo = fake()->randomFloat(2, 80, 900);

        return [
            'modelo_id' => Modelo::factory(),
            'imei' => fake()->unique()->numerify('###############'),
            'costo' => $costo,
            'precio' => round($costo * fake()->randomFloat(2, 1.1, 1.4), 2),
            'estado' => EstadoUnidad::Disponible,
        ];
    }

    public function vendido(): static
    {
        return $this->state(fn (array $attributes) => ['estado' => EstadoUnidad::Vendido]);
    }

    public function defectuoso(): static
    {
        return $this->state(fn (array $attributes) => ['estado' => EstadoUnidad::Defectuoso]);
    }
}
