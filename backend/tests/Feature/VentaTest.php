<?php

namespace Tests\Feature;

use App\Enums\EstadoUnidad;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VentaTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    private function disponible(float $precio = 100): Unidad
    {
        return Unidad::factory()->create(['estado' => 'disponible', 'precio' => $precio]);
    }

    public function test_guests_cannot_manage_sales(): void
    {
        $this->getJson('/api/ventas')->assertStatus(401);
        $this->postJson('/api/ventas', [])->assertStatus(401);
    }

    public function test_owner_registers_a_sale_with_mixed_payments(): void
    {
        $a = $this->disponible(100);
        $b = $this->disponible(50.50);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$a->id, $b->id],
                'pagos' => [
                    ['metodo' => 'efectivo', 'monto' => '60.50'],
                    ['metodo' => 'tarjeta_credito', 'monto' => '90.00', 'referencia' => 'AUTH-123'],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('data.total', '150.50')
            ->assertJsonPath('data.items_count', 2)
            ->assertJsonPath('data.numero', 'V-000001')
            ->assertJsonPath('data.pagos.1.metodo', 'tarjeta_credito');

        $this->assertDatabaseHas('ventas', ['total' => '150.50']);
        $this->assertDatabaseHas('venta_items', ['unidad_id' => $a->id, 'precio' => '100.00']);
        $this->assertDatabaseHas('pagos', ['metodo' => 'efectivo', 'monto' => '60.50']);
        $this->assertSame(EstadoUnidad::Vendido, $a->fresh()->estado);
        $this->assertSame(EstadoUnidad::Vendido, $b->fresh()->estado);
    }

    public function test_payment_must_cover_the_total_exactly(): void
    {
        $unidad = $this->disponible(100);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => '99.99']],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['pagos']);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => '100.01']],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['pagos']);

        $this->assertDatabaseCount('ventas', 0);
    }

    public function test_sold_or_defective_units_cannot_be_sold_again(): void
    {
        $vendida = Unidad::factory()->vendido()->create();
        $defectuosa = Unidad::factory()->defectuoso()->create();

        foreach ([$vendida, $defectuosa] as $unidad) {
            $this->actingAsOwner()
                ->postJson('/api/ventas', [
                    'unidad_ids' => [$unidad->id],
                    'pagos' => [['metodo' => 'efectivo', 'monto' => $unidad->precio]],
                ])
                ->assertStatus(422)
                ->assertJsonValidationErrors(['unidad_ids']);
        }

        $this->assertDatabaseCount('ventas', 0);
    }

    public function test_a_failed_sale_rolls_back_every_change(): void
    {
        $disponible = $this->disponible(100);
        $vendida = Unidad::factory()->vendido()->create(['precio' => 100]);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$disponible->id, $vendida->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => '200.00']],
            ])
            ->assertStatus(422);

        $this->assertDatabaseCount('ventas', 0);
        $this->assertDatabaseCount('venta_items', 0);
        $this->assertDatabaseCount('pagos', 0);
        $this->assertSame(EstadoUnidad::Disponible, $disponible->fresh()->estado);
    }

    public function test_duplicate_units_in_the_same_sale_are_rejected(): void
    {
        $unidad = $this->disponible(100);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id, $unidad->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => '200.00']],
            ])
            ->assertStatus(422);

        $this->assertDatabaseCount('ventas', 0);
    }

    public function test_invalid_payment_method_is_rejected(): void
    {
        $unidad = $this->disponible(100);

        $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id],
                'pagos' => [['metodo' => 'bitcoin', 'monto' => '100.00']],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['pagos.0.metodo']);
    }

    public function test_owner_lists_and_reads_sales(): void
    {
        $unidad = $this->disponible(100);

        $creada = $this->actingAsOwner()
            ->postJson('/api/ventas', [
                'unidad_ids' => [$unidad->id],
                'pagos' => [['metodo' => 'efectivo', 'monto' => '100.00']],
            ])
            ->json('data');

        $this->actingAsOwner()
            ->getJson('/api/ventas')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.numero', 'V-000001')
            ->assertJsonPath('data.0.items_count', 1);

        $this->actingAsOwner()
            ->getJson("/api/ventas/{$creada['id']}")
            ->assertOk()
            ->assertJsonPath('data.items.0.unidad.imei', $unidad->imei)
            ->assertJsonPath('data.pagos.0.metodo', 'efectivo');
    }
}
