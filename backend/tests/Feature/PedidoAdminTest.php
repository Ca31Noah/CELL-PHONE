<?php

namespace Tests\Feature;

use App\Models\Modelo;
use App\Models\Pedido;
use App\Models\Unidad;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PedidoAdminTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsOwner(): static
    {
        return $this->actingAs(User::factory()->create());
    }

    private function crearPedidoPagado(): Pedido
    {
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 100]);

        $token = $this->postJson('/api/store/pedidos', [
            'cliente' => ['nombre' => 'Ana Cliente', 'telefono' => '3815550000'],
            'entrega' => 'retiro',
            'items' => [['modelo_id' => $modelo->id, 'cantidad' => 1]],
        ])->json('data.token');

        $this->postJson("/api/store/pedidos/{$token}/pagar-simulado")->assertOk();

        return Pedido::firstOrFail();
    }

    public function test_guests_cannot_manage_orders(): void
    {
        $this->getJson('/api/pedidos')->assertStatus(401);
    }

    public function test_owner_lists_and_reads_orders(): void
    {
        $pedido = $this->crearPedidoPagado();

        $this->actingAsOwner()
            ->getJson('/api/pedidos')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.numero', $pedido->numero)
            ->assertJsonPath('data.0.estado', 'pagado')
            ->assertJsonPath('data.0.items_count', 1);

        $this->actingAsOwner()
            ->getJson("/api/pedidos/{$pedido->id}")
            ->assertOk()
            ->assertJsonPath('data.cliente.nombre', 'Ana Cliente')
            ->assertJsonPath('data.items.0.unidad.imei', Unidad::first()->imei);
    }

    public function test_only_paid_orders_can_be_delivered(): void
    {
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 100]);

        $token = $this->postJson('/api/store/pedidos', [
            'cliente' => ['nombre' => 'Ana Cliente', 'telefono' => '3815550000'],
            'entrega' => 'retiro',
            'items' => [['modelo_id' => $modelo->id, 'cantidad' => 1]],
        ])->json('data.token');

        $pendiente = Pedido::firstOrFail();

        $this->actingAsOwner()
            ->postJson("/api/pedidos/{$pendiente->id}/entregar")
            ->assertStatus(422);

        $this->postJson("/api/store/pedidos/{$token}/pagar-simulado")->assertOk();

        $this->actingAsOwner()
            ->postJson("/api/pedidos/{$pendiente->id}/entregar")
            ->assertOk()
            ->assertJsonPath('data.estado', 'entregado');

        $this->assertNotNull($pendiente->fresh()->entregado_en);
    }

    public function test_owner_can_cancel_a_pending_order_and_release_its_units(): void
    {
        $modelo = Modelo::factory()->create();
        Unidad::factory()->for($modelo)->create(['estado' => 'disponible', 'precio' => 100]);

        $this->postJson('/api/store/pedidos', [
            'cliente' => ['nombre' => 'Ana Cliente', 'telefono' => '3815550000'],
            'entrega' => 'retiro',
            'items' => [['modelo_id' => $modelo->id, 'cantidad' => 1]],
        ])->assertCreated();

        $pedido = Pedido::firstOrFail();

        $this->actingAsOwner()
            ->postJson("/api/pedidos/{$pedido->id}/cancelar")
            ->assertOk()
            ->assertJsonPath('data.estado', 'cancelado');

        $this->assertSame(1, Unidad::where('estado', 'disponible')->count());
    }
}
