<?php

namespace Tests\Feature;

use App\Enums\EstadoUnidad;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DevolucionTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    private function vender(Unidad $unidad): int
    {
        return $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => $unidad->precio]],
            ])
            ->assertCreated()
            ->json('data.id');
    }

    public function test_guests_cannot_register_returns(): void
    {
        $this->postJson('/api/ventas/1/devoluciones', [])->assertStatus(401);
    }

    public function test_owner_returns_a_sold_unit_and_it_becomes_defective(): void
    {
        $unidad = Unidad::factory()->create(['estado' => 'disponible', 'precio' => 100]);
        $ventaId = $this->vender($unidad);

        $this->actingAsOwner()
            ->postJson("/api/ventas/{$ventaId}/devoluciones", [
                'unidad_id' => $unidad->id,
                'motivo' => 'Pantalla rota',
            ])
            ->assertCreated()
            ->assertJsonPath('data.motivo', 'Pantalla rota')
            ->assertJsonPath('data.unidad.imei', $unidad->imei);

        $this->assertSame(EstadoUnidad::Defectuoso, $unidad->fresh()->estado);
        $this->assertDatabaseHas('devoluciones', [
            'venta_id' => $ventaId,
            'unidad_id' => $unidad->id,
            'motivo' => 'Pantalla rota',
        ]);

        $this->actingAsOwner()
            ->getJson("/api/ventas/{$ventaId}")
            ->assertOk()
            ->assertJsonPath('data.total', '100.00')
            ->assertJsonPath('data.devoluciones.0.unidad.imei', $unidad->imei);

        $this->actingAsOwner()
            ->getJson('/api/unidades')
            ->assertOk()
            ->assertJsonPath('resumen.defectuosos', 1)
            ->assertJsonPath('resumen.vendidos', 0);
    }

    public function test_a_unit_from_another_sale_cannot_be_returned(): void
    {
        $vendida = Unidad::factory()->create(['estado' => 'disponible', 'precio' => 100]);
        $ajena = Unidad::factory()->create(['estado' => 'disponible', 'precio' => 100]);
        $ventaId = $this->vender($vendida);

        $this->actingAsOwner()
            ->postJson("/api/ventas/{$ventaId}/devoluciones", [
                'unidad_id' => $ajena->id,
                'motivo' => 'No corresponde',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['unidad_id']);

        $this->assertSame(EstadoUnidad::Disponible, $ajena->fresh()->estado);
        $this->assertDatabaseCount('devoluciones', 0);
    }

    public function test_the_same_unit_cannot_be_returned_twice(): void
    {
        $unidad = Unidad::factory()->create(['estado' => 'disponible', 'precio' => 100]);
        $ventaId = $this->vender($unidad);

        $this->actingAsOwner()
            ->postJson("/api/ventas/{$ventaId}/devoluciones", [
                'unidad_id' => $unidad->id,
                'motivo' => 'Primera devolución',
            ])
            ->assertCreated();

        $this->actingAsOwner()
            ->postJson("/api/ventas/{$ventaId}/devoluciones", [
                'unidad_id' => $unidad->id,
                'motivo' => 'Segunda devolución',
            ])
            ->assertStatus(422);

        $this->assertDatabaseCount('devoluciones', 1);
    }

    public function test_motivo_is_required_and_nothing_changes_without_it(): void
    {
        $unidad = Unidad::factory()->create(['estado' => 'disponible', 'precio' => 100]);
        $ventaId = $this->vender($unidad);

        $this->actingAsOwner()
            ->postJson("/api/ventas/{$ventaId}/devoluciones", ['unidad_id' => $unidad->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['motivo']);

        $this->assertSame(EstadoUnidad::Vendido, $unidad->fresh()->estado);
        $this->assertDatabaseCount('devoluciones', 0);
    }
}
