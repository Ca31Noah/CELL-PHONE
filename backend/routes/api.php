<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DevolucionController;
use App\Http\Controllers\Api\ModeloController;
use App\Http\Controllers\Api\ModeloFotoController;
use App\Http\Controllers\Api\PedidoController;
use App\Http\Controllers\Api\TiendaController;
use App\Http\Controllers\Api\UnidadController;
use App\Http\Controllers\Api\VentaController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

// Public storefront: no session required.
Route::prefix('store')->group(function (): void {
    Route::get('/catalogo', [TiendaController::class, 'catalogo']);
    Route::get('/modelos/{modelo}', [TiendaController::class, 'modelo']);
    Route::post('/pedidos', [TiendaController::class, 'crearPedido']);
    Route::get('/pedidos/{pedido:token}', [TiendaController::class, 'verPedido']);
    Route::post('/pedidos/{pedido:token}/pagar-simulado', [TiendaController::class, 'pagarSimulado']);
    Route::post('/pedidos/{pedido:token}/cancelar', [TiendaController::class, 'cancelar']);
});

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/unidades/por-imei/{imei}', [UnidadController::class, 'porImei']);
    // The English inflector would name the parameter "unidade"; keep the
    // Spanish singular so route-model binding matches "$unidad".
    Route::apiResource('unidades', UnidadController::class)
        ->parameters(['unidades' => 'unidad']);
    Route::apiResource('modelos', ModeloController::class);
    Route::post('/modelos/{modelo}/fotos', [ModeloFotoController::class, 'store']);
    Route::delete('/modelos/{modelo}/fotos/{foto}', [ModeloFotoController::class, 'destroy']);
    Route::post('/ventas/{venta}/devoluciones', [DevolucionController::class, 'store']);
    Route::apiResource('ventas', VentaController::class)
        ->only(['index', 'store', 'show'])
        ->parameters(['ventas' => 'venta']);

    Route::post('/pedidos/{pedido}/entregar', [PedidoController::class, 'entregar']);
    Route::post('/pedidos/{pedido}/cancelar', [PedidoController::class, 'cancelar']);
    Route::apiResource('pedidos', PedidoController::class)
        ->only(['index', 'show'])
        ->parameters(['pedidos' => 'pedido']);
});
