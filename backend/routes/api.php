<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DevolucionController;
use App\Http\Controllers\Api\ModeloController;
use App\Http\Controllers\Api\UnidadController;
use App\Http\Controllers\Api\VentaController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/unidades/por-imei/{imei}', [UnidadController::class, 'porImei']);
    // The English inflector would name the parameter "unidade"; keep the
    // Spanish singular so route-model binding matches "$unidad".
    Route::apiResource('unidades', UnidadController::class)
        ->parameters(['unidades' => 'unidad']);
    Route::apiResource('modelos', ModeloController::class)->except('show');
    Route::post('/ventas/{venta}/devoluciones', [DevolucionController::class, 'store']);
    Route::apiResource('ventas', VentaController::class)
        ->only(['index', 'store', 'show'])
        ->parameters(['ventas' => 'venta']);
});
