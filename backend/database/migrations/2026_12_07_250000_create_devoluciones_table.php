<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('devoluciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venta_id')->constrained('ventas')->restrictOnDelete();
            // A unit can be returned only once; it stays linked to its sale.
            $table->foreignId('unidad_id')->constrained('unidades')->restrictOnDelete();
            $table->string('motivo', 255);
            $table->timestamp('fecha');
            $table->timestamps();

            $table->unique('unidad_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('devoluciones');
    }
};
