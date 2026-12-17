<?php

namespace Tests\Feature;

use App\Models\Modelo;
use App\Models\Pedido;
use App\Models\Unidad;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TiendaTest extends TestCase
{
    use RefreshDatabase;

    private function modeloConUnidades(int $cantidad, float $precio = 100): Modelo
    {
        $modelo = Modelo::factory()->create();

        Unidad::factory()->count($cantidad)->for($modelo)->create([
            'estado' => 'disponible',
            'precio' => $precio,
        ]);

        return $modelo;
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Modelo $modelo, int $cantidad = 1): array
    {
        return [
            'cliente' => [
                'nombre' => 'Ana Cliente',
                'telefono' => '3815550000',
                'email' => 'ana@example.test',
            ],
            'entrega' => 'retiro',
            'items' => [['modelo_id' => $modelo->id, 'cantidad' => $cantidad]],
        ];
    }

    public function test_public_catalog_lists_only_models_with_available_units(): void
    {
        $conStock = $this->modeloConUnidades(2, 150);
        $sinStock = Modelo::factory()->create();
        Unidad::factory()->for($sinStock)->vendido()->create();

        $this->getJson('/api/store/catalogo')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $conStock->id)
            ->assertJsonPath('data.0.disponibles', 2)
            ->assertJsonPath('data.0.precio_desde', '150.00');
    }

    public function test_public_model_detail_exposes_stock_and_price_range(): void
    {
        $modelo = $this->modeloConUnidades(2, 150);
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 200]);
        Unidad::factory()->for($modelo)->vendido()->create(['precio' => 999]);

        $this->getJson("/api/store/modelos/{$modelo->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $modelo->id)
            ->assertJsonPath('data.disponibles', 3)
            ->assertJsonPath('data.precio_desde', '150.00')
            ->assertJsonPath('data.precio_hasta', '200.00')
            ->assertJsonPath('data.fotos', []);
    }

    public function test_public_model_detail_returns_404_for_unknown_model(): void
    {
        $this->getJson('/api/store/modelos/999')->assertNotFound();
    }

    public function test_customer_places_an_order_and_units_are_reserved(): void
    {
        $modelo = $this->modeloConUnidades(3, 100);

        $this->postJson('/api/store/pedidos', $this->payload($modelo, 2))
            ->assertCreated()
            ->assertJsonPath('data.numero', 'P-000001')
            ->assertJsonPath('data.estado', 'pendiente')
            ->assertJsonPath('data.total', '200.00')
            ->assertJsonCount(2, 'data.items');

        $this->assertSame(2, Unidad::where('estado', 'reservado')->count());
        $this->assertSame(1, Unidad::where('estado', 'disponible')->count());
        $this->assertDatabaseHas('pedidos', ['total' => '200.00', 'estado' => 'pendiente']);
    }

    public function test_order_assigns_the_cheapest_units_first(): void
    {
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 120]);
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 100]);

        $this->postJson('/api/store/pedidos', $this->payload($modelo))
            ->assertCreated()
            ->assertJsonPath('data.total', '100.00');

        $this->assertSame(1, Unidad::where('precio', 100)->where('estado', 'reservado')->count());
        $this->assertSame(1, Unidad::where('precio', 120)->where('estado', 'disponible')->count());
    }

    public function test_order_without_enough_stock_is_rejected_without_reserving_anything(): void
    {
        $modelo = $this->modeloConUnidades(1);

        $this->postJson('/api/store/pedidos', $this->payload($modelo, 2))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['items']);

        $this->assertDatabaseCount('pedidos', 0);
        $this->assertSame(1, Unidad::where('estado', 'disponible')->count());
    }

    public function test_shipping_requires_an_address(): void
    {
        $modelo = $this->modeloConUnidades(1);

        $this->postJson('/api/store/pedidos', [...$this->payload($modelo), 'entrega' => 'envio'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['direccion']);
    }

    public function test_public_order_detail_is_reachable_only_with_its_token(): void
    {
        $modelo = $this->modeloConUnidades(1);
        $token = $this->postJson('/api/store/pedidos', $this->payload($modelo))->json('data.token');

        $this->getJson("/api/store/pedidos/{$token}")
            ->assertOk()
            ->assertJsonPath('data.estado', 'pendiente')
            ->assertJsonPath('data.items.0.unidad.imei', Unidad::first()->imei);

        $this->getJson('/api/store/pedidos/no-existe')->assertNotFound();
    }

    public function test_simulated_payment_marks_the_order_paid_and_units_sold(): void
    {
        $modelo = $this->modeloConUnidades(1);
        $token = $this->postJson('/api/store/pedidos', $this->payload($modelo))->json('data.token');

        $this->postJson("/api/store/pedidos/{$token}/pagar-simulado")
            ->assertOk()
            ->assertJsonPath('data.estado', 'pagado')
            ->assertJsonPath('data.metodo_pago', 'simulado');

        $this->assertSame(1, Unidad::where('estado', 'vendido')->count());
        $this->assertNotNull(Pedido::first()->pagado_en);

        $this->postJson("/api/store/pedidos/{$token}/pagar-simulado")
            ->assertStatus(422);
    }

    public function test_customer_can_cancel_a_pending_order_and_units_are_released(): void
    {
        $modelo = $this->modeloConUnidades(1);
        $token = $this->postJson('/api/store/pedidos', $this->payload($modelo))->json('data.token');

        $this->postJson("/api/store/pedidos/{$token}/cancelar")
            ->assertOk()
            ->assertJsonPath('data.estado', 'cancelado');

        $this->assertSame(1, Unidad::where('estado', 'disponible')->count());
    }
}
