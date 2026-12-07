<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('venta_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venta_id')->constrained('ventas')->cascadeOnDelete();
            // A sold unit stays linked to its sale as historical evidence.
            $table->foreignId('unidad_id')->constrained('unidades')->restrictOnDelete();
            $table->decimal('precio', 12, 2);
            $table->timestamps();

            $table->unique(['venta_id', 'unidad_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('venta_items');
    }
};
