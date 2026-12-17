<?php

namespace Tests\Feature;

use App\Models\Modelo;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModeloTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    public function test_guests_cannot_manage_models(): void
    {
        $this->getJson('/api/modelos')->assertStatus(401);
        $this->postJson('/api/modelos', ['marca' => 'Samsung', 'nombre' => 'A15'])->assertStatus(401);
    }

    public function test_owner_lists_models_with_their_unit_counts(): void
    {
        $modelo = Modelo::factory()->create(['marca' => 'Samsung', 'nombre' => 'Galaxy A15']);
        Unidad::factory()->count(2)->for($modelo)->create();

        $this->actingAsOwner()
            ->getJson('/api/modelos')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.marca', 'Samsung')
            ->assertJsonPath('data.0.nombre', 'Galaxy A15')
            ->assertJsonPath('data.0.unidades_count', 2);
    }

    public function test_owner_creates_a_model(): void
    {
        $this->actingAsOwner()
            ->postJson('/api/modelos', ['marca' => 'Xiaomi', 'nombre' => 'Redmi 13C'])
            ->assertCreated()
            ->assertJsonPath('data.marca', 'Xiaomi')
            ->assertJsonPath('data.nombre', 'Redmi 13C');

        $this->assertDatabaseHas('modelos', ['marca' => 'Xiaomi', 'nombre' => 'Redmi 13C']);
    }

    public function test_duplicate_model_is_rejected(): void
    {
        Modelo::factory()->create(['marca' => 'Apple', 'nombre' => 'iPhone 15']);

        $this->actingAsOwner()
            ->postJson('/api/modelos', ['marca' => 'Apple', 'nombre' => 'iPhone 15'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['nombre']);
    }

    public function test_owner_shows_a_model_with_its_photos(): void
    {
        $modelo = Modelo::factory()->create(['marca' => 'Apple', 'nombre' => 'iPhone 15']);

        $this->actingAsOwner()
            ->getJson("/api/modelos/{$modelo->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $modelo->id)
            ->assertJsonPath('data.marca', 'Apple')
            ->assertJsonPath('data.fotos', []);
    }

    public function test_owner_updates_a_model(): void
    {
        $modelo = Modelo::factory()->create(['marca' => 'Moto', 'nombre' => 'G24']);

        $this->actingAsOwner()
            ->putJson("/api/modelos/{$modelo->id}", ['marca' => 'Motorola', 'nombre' => 'Moto G24'])
            ->assertOk()
            ->assertJsonPath('data.marca', 'Motorola')
            ->assertJsonPath('data.nombre', 'Moto G24');
    }

    public function test_model_with_units_cannot_be_deleted(): void
    {
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create();

        $this->actingAsOwner()
            ->deleteJson("/api/modelos/{$modelo->id}")
            ->assertStatus(422);

        $this->assertDatabaseHas('modelos', ['id' => $modelo->id]);
    }

    public function test_empty_model_can_be_deleted(): void
    {
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->deleteJson("/api/modelos/{$modelo->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('modelos', ['id' => $modelo->id]);
    }
}
