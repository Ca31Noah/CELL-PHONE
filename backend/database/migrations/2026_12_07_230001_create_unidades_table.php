<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unidades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('modelo_id')->constrained('modelos')->restrictOnDelete();

            // Every handset is a single unit serialized by its IMEI.
            $table->string('imei', 20)->unique();
            $table->decimal('costo', 12, 2);
            $table->decimal('precio', 12, 2);
            $table->string('estado', 20)->default('disponible')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('unidades');
    }
};
