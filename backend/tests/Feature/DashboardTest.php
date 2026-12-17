<?php

namespace Tests\Feature;

use App\Models\Devolucion;
use App\Models\Pedido;
use App\Models\Unidad;
use App\Models\User;
use App\Models\Venta;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_see_the_dashboard(): void
    {
        $this->getJson('/api/dashboard')->assertStatus(401);
    }

    public function test_it_summarises_units_sales_orders_and_returns(): void
    {
        $user = User::factory()->create(['name' => 'Ana Admin']);

        Unidad::factory()->count(3)->create(['estado' => 'disponible']);
        Unidad::factory()->create(['estado' => 'vendido']);
        Unidad::factory()->create(['estado' => 'defectuoso']);

        $ventaHoy = Venta::create([
            'user_id' => $user->id,
            'numero' => 'V-000001',
            'total' => 150.50,
            'fecha' => now(),
        ]);
        Venta::create([
            'user_id' => $user->id,
            'numero' => 'V-000002',
            'total' => 999,
            'fecha' => now()->subDay(),
        ]);

        $unidad = Unidad::factory()->create();

        Pedido::create([
            'numero' => 'P-000001',
            'token' => 'token-pendiente',
            'cliente_nombre' => 'Cliente Uno',
            'cliente_telefono' => '555-0001',
            'entrega' => 'retiro',
            'total' => 100,
            'estado' => 'pendiente',
        ]);
        Pedido::create([
            'numero' => 'P-000002',
            'token' => 'token-pagado',
            'cliente_nombre' => 'Cliente Dos',
            'cliente_telefono' => '555-0002',
            'entrega' => 'retiro',
            'total' => 200,
            'estado' => 'pagado',
        ]);
        Pedido::create([
            'numero' => 'P-000003',
            'token' => 'token-entregado',
            'cliente_nombre' => 'Cliente Tres',
            'cliente_telefono' => '555-0003',
            'entrega' => 'retiro',
            'total' => 300,
            'estado' => 'entregado',
        ]);

        Devolucion::create([
            'venta_id' => $ventaHoy->id,
            'unidad_id' => $unidad->id,
            'motivo' => 'Pantalla rota',
            'fecha' => now(),
        ]);

        $this->actingAs($user)
            ->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('unidades.disponibles', 4)
            ->assertJsonPath('unidades.vendidos', 1)
            ->assertJsonPath('unidades.defectuosos', 1)
            ->assertJsonPath('ventas_hoy.cantidad', 1)
            ->assertJsonPath('ventas_hoy.monto', '150.50')
            ->assertJsonPath('pedidos.pendientes', 1)
            ->assertJsonPath('pedidos.por_entregar', 1)
            ->assertJsonPath('devoluciones.total', 1)
            ->assertJsonPath('devoluciones.ultimos_7_dias', 1)
            ->assertJsonPath('ultimas_ventas.0.numero', 'V-000001')
            ->assertJsonPath('ultimas_ventas.0.vendedor', 'Ana Admin');
    }
}
