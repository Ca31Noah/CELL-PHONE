<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pedidos', function (Blueprint $table) {
            $table->id();
            // Human order number (P-000001), derived from the id after insert.
            $table->string('numero', 20)->nullable()->unique();
            // Secret used by the public order page instead of exposing the id.
            $table->uuid('token')->unique();

            $table->string('cliente_nombre', 120);
            $table->string('cliente_telefono', 40);
            $table->string('cliente_email', 120)->nullable();

            $table->string('entrega', 20);
            $table->string('direccion', 255)->nullable();

            $table->decimal('total', 12, 2);
            $table->string('estado', 20)->default('pendiente')->index();

            // Payment data (simulated today, MercadoPago later).
            $table->string('metodo_pago', 30)->nullable();
            $table->string('referencia_pago', 60)->nullable();
            $table->timestamp('pagado_en')->nullable();
            $table->timestamp('entregado_en')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pedidos');
    }
};
