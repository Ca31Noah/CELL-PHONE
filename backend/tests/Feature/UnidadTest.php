<?php

namespace Tests\Feature;

use App\Models\Modelo;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UnidadTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    public function test_guests_cannot_manage_units(): void
    {
        $this->getJson('/api/unidades')->assertStatus(401);
        $this->postJson('/api/unidades', [])->assertStatus(401);
    }

    public function test_owner_registers_a_unit(): void
    {
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson('/api/unidades', [
                'modelo_id' => $modelo->id,
                'imei' => '356938035643809',
                'costo' => '150000.50',
                'precio' => '199999.99',
            ])
            ->assertCreated()
            ->assertJsonPath('data.imei', '356938035643809')
            ->assertJsonPath('data.estado', 'disponible')
            ->assertJsonPath('data.modelo.id', $modelo->id);

        $this->assertDatabaseHas('unidades', [
            'imei' => '356938035643809',
            'estado' => 'disponible',
            'costo' => '150000.50',
            'precio' => '199999.99',
        ]);
    }

    public function test_imei_is_normalized_and_must_have_15_digits(): void
    {
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson('/api/unidades', [
                'modelo_id' => $modelo->id,
                'imei' => '35 6938-035643 809',
                'costo' => '100',
                'precio' => '120',
            ])
            ->assertCreated()
            ->assertJsonPath('data.imei', '356938035643809');

        $this->actingAsOwner()
            ->postJson('/api/unidades', [
                'modelo_id' => $modelo->id,
                'imei' => '12345',
                'costo' => '100',
                'precio' => '120',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['imei']);
    }

    public function test_duplicate_imei_is_rejected(): void
    {
        $existente = Unidad::factory()->create(['imei' => '356938035643809']);
        $modelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->postJson('/api/unidades', [
                'modelo_id' => $modelo->id,
                'imei' => $existente->imei,
                'costo' => '100',
                'precio' => '120',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['imei']);
    }

    public function test_owner_lists_units_with_filters_and_summary(): void
    {
        $modelo = Modelo::factory()->create(['marca' => 'Samsung', 'nombre' => 'Galaxy A15']);
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'imei' => '111111111111111']);
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'imei' => '444444444444444']);
        Unidad::factory()->for($modelo)->create(['estado' => 'vendido', 'imei' => '222222222222222']);
        Unidad::factory()->for($modelo)->create(['estado' => 'defectuoso', 'imei' => '333333333333333']);

        $this->actingAsOwner()
            ->getJson('/api/unidades?estado=disponible')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('resumen.disponibles', 2)
            ->assertJsonPath('resumen.vendidos', 1)
            ->assertJsonPath('resumen.defectuosos', 1)
            ->assertJsonPath('resumen.total', 4);

        $this->actingAsOwner()
            ->getJson('/api/unidades?search=Galaxy')
            ->assertOk()
            ->assertJsonCount(4, 'data');

        $this->actingAsOwner()
            ->getJson('/api/unidades?search=2222')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.imei', '222222222222222');
    }

    public function test_owner_finds_a_unit_by_imei(): void
    {
        $unidad = Unidad::factory()->create(['imei' => '356938035643809']);

        $this->actingAsOwner()
            ->getJson('/api/unidades/por-imei/356938035643809')
            ->assertOk()
            ->assertJsonPath('data.id', $unidad->id)
            ->assertJsonPath('data.imei', '356938035643809');

        $this->actingAsOwner()
            ->getJson('/api/unidades/por-imei/999999999999999')
            ->assertNotFound();
    }

    public function test_owner_updates_an_available_unit(): void
    {
        $unidad = Unidad::factory()->create(['estado' => 'disponible']);
        $otroModelo = Modelo::factory()->create();

        $this->actingAsOwner()
            ->putJson("/api/unidades/{$unidad->id}", [
                'modelo_id' => $otroModelo->id,
                'imei' => '356938035643809',
                'costo' => '90.00',
                'precio' => '110.00',
            ])
            ->assertOk()
            ->assertJsonPath('data.imei', '356938035643809')
            ->assertJsonPath('data.modelo.id', $otroModelo->id);
    }

    public function test_sold_or_defective_units_cannot_be_updated_or_deleted(): void
    {
        foreach (['vendido', 'defectuoso'] as $estado) {
            $unidad = Unidad::factory()->create(['estado' => $estado]);

            $this->actingAsOwner()
                ->putJson("/api/unidades/{$unidad->id}", [
                    'modelo_id' => $unidad->modelo_id,
                    'imei' => $unidad->imei,
                    'costo' => '1.00',
                    'precio' => '2.00',
                ])
                ->assertStatus(422);

            $this->actingAsOwner()
                ->deleteJson("/api/unidades/{$unidad->id}")
                ->assertStatus(422);
        }
    }

    public function test_available_unit_can_be_deleted(): void
    {
        $unidad = Unidad::factory()->create(['estado' => 'disponible']);

        $this->actingAsOwner()
            ->deleteJson("/api/unidades/{$unidad->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('unidades', ['id' => $unidad->id]);
    }
}
