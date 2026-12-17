<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoPedido;
use App\Enums\EstadoUnidad;
use App\Http\Controllers\Controller;
use App\Models\Devolucion;
use App\Models\Pedido;
use App\Models\Unidad;
use App\Models\Venta;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $unidadesPorEstado = Unidad::query()
            ->selectRaw('estado, count(*) as total')
            ->groupBy('estado')
            ->pluck('total', 'estado');

        $contarUnidades = fn (EstadoUnidad $estado): int => (int) ($unidadesPorEstado[$estado->value] ?? 0);

        $unidades = [
            'disponibles' => $contarUnidades(EstadoUnidad::Disponible),
            'reservados' => $contarUnidades(EstadoUnidad::Reservado),
            'vendidos' => $contarUnidades(EstadoUnidad::Vendido),
            'defectuosos' => $contarUnidades(EstadoUnidad::Defectuoso),
        ];
        $unidades['total'] = array_sum($unidades);

        $ventasHoy = Venta::query()->whereDate('fecha', today());

        $ultimasVentas = Venta::query()
            ->with('user:id,name')
            ->withCount('items')
            ->latest('fecha')
            ->limit(5)
            ->get()
            ->map(fn (Venta $venta): array => [
                'id' => $venta->id,
                'numero' => $venta->numero,
                'fecha' => $venta->fecha?->toIso8601String(),
                'total' => $venta->total,
                'vendedor' => $venta->user?->name,
                'items_count' => $venta->items_count,
            ]);

        return response()->json([
            'unidades' => $unidades,
            'ventas_hoy' => [
                'cantidad' => (clone $ventasHoy)->count(),
                'monto' => number_format((float) (clone $ventasHoy)->sum('total'), 2, '.', ''),
            ],
            'pedidos' => [
                'pendientes' => Pedido::query()->where('estado', EstadoPedido::Pendiente)->count(),
                'por_entregar' => Pedido::query()->where('estado', EstadoPedido::Pagado)->count(),
            ],
            'devoluciones' => [
                'total' => Devolucion::query()->count(),
                'ultimos_7_dias' => Devolucion::query()->where('fecha', '>=', now()->subDays(7))->count(),
            ],
            'ultimas_ventas' => $ultimasVentas,
        ]);
    }
}
