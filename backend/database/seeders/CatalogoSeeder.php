<?php

namespace Database\Seeders;

use App\Enums\EstadoUnidad;
use App\Models\Modelo;
use App\Models\Unidad;
use Illuminate\Database\Seeder;

class CatalogoSeeder extends Seeder
{
    /**
     * Catalog of major smartphone brands and models with initial available units.
     *
     * @return list<array{marca: string, nombre: string, costo: float, precio: float, stock: int}>
     */
    public static function catalogDefinitions(): array
    {
        return [
            // Apple
            ['marca' => 'Apple', 'nombre' => 'iPhone 16 Pro Max', 'costo' => 1120.00, 'precio' => 1399.00, 'stock' => 4],
            ['marca' => 'Apple', 'nombre' => 'iPhone 16 Pro', 'costo' => 960.00, 'precio' => 1199.00, 'stock' => 4],
            ['marca' => 'Apple', 'nombre' => 'iPhone 16 Plus', 'costo' => 820.00, 'precio' => 1029.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 16', 'costo' => 730.00, 'precio' => 919.00, 'stock' => 5],
            ['marca' => 'Apple', 'nombre' => 'iPhone 15 Pro Max', 'costo' => 980.00, 'precio' => 1229.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 15', 'costo' => 640.00, 'precio' => 799.00, 'stock' => 4],
            ['marca' => 'Apple', 'nombre' => 'iPhone 14', 'costo' => 540.00, 'precio' => 689.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 13', 'costo' => 450.00, 'precio' => 579.00, 'stock' => 4],

            // Samsung
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S24 Ultra', 'costo' => 990.00, 'precio' => 1249.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S24+', 'costo' => 790.00, 'precio' => 989.00, 'stock' => 3],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S24', 'costo' => 650.00, 'precio' => 819.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S23', 'costo' => 530.00, 'precio' => 679.00, 'stock' => 3],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S23 FE', 'costo' => 420.00, 'precio' => 539.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy Z Fold6', 'costo' => 1350.00, 'precio' => 1699.00, 'stock' => 2],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy Z Flip6', 'costo' => 840.00, 'precio' => 1049.00, 'stock' => 3],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A55 5G', 'costo' => 330.00, 'precio' => 429.00, 'stock' => 5],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A35 5G', 'costo' => 260.00, 'precio' => 339.00, 'stock' => 5],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A15', 'costo' => 145.00, 'precio' => 199.00, 'stock' => 6],

            // Xiaomi
            ['marca' => 'Xiaomi', 'nombre' => 'Xiaomi 14 Ultra', 'costo' => 950.00, 'precio' => 1199.00, 'stock' => 2],
            ['marca' => 'Xiaomi', 'nombre' => 'Xiaomi 14', 'costo' => 670.00, 'precio' => 849.00, 'stock' => 3],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi Note 14 Pro+', 'costo' => 360.00, 'precio' => 469.00, 'stock' => 4],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi Note 14 Pro', 'costo' => 295.00, 'precio' => 389.00, 'stock' => 5],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi Note 13 Pro 5G', 'costo' => 255.00, 'precio' => 329.00, 'stock' => 4],
            ['marca' => 'Xiaomi', 'nombre' => 'Poco F6 Pro', 'costo' => 390.00, 'precio' => 499.00, 'stock' => 3],
            ['marca' => 'Xiaomi', 'nombre' => 'Poco X6 Pro', 'costo' => 280.00, 'precio' => 359.00, 'stock' => 5],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi 14C', 'costo' => 110.00, 'precio' => 149.00, 'stock' => 6],

            // Motorola
            ['marca' => 'Motorola', 'nombre' => 'Edge 50 Ultra', 'costo' => 690.00, 'precio' => 879.00, 'stock' => 3],
            ['marca' => 'Motorola', 'nombre' => 'Edge 50 Pro', 'costo' => 460.00, 'precio' => 589.00, 'stock' => 4],
            ['marca' => 'Motorola', 'nombre' => 'Razr 50 Ultra', 'costo' => 790.00, 'precio' => 999.00, 'stock' => 2],
            ['marca' => 'Motorola', 'nombre' => 'Moto G85 5G', 'costo' => 230.00, 'precio' => 299.00, 'stock' => 5],
            ['marca' => 'Motorola', 'nombre' => 'Moto G54 5G', 'costo' => 170.00, 'precio' => 229.00, 'stock' => 5],
            ['marca' => 'Motorola', 'nombre' => 'Moto G24', 'costo' => 115.00, 'precio' => 159.00, 'stock' => 5],

            // Honor
            ['marca' => 'Honor', 'nombre' => 'Magic6 Pro', 'costo' => 840.00, 'precio' => 1049.00, 'stock' => 2],
            ['marca' => 'Honor', 'nombre' => 'Honor 200 Pro', 'costo' => 520.00, 'precio' => 659.00, 'stock' => 3],
            ['marca' => 'Honor', 'nombre' => 'Honor X9b', 'costo' => 270.00, 'precio' => 349.00, 'stock' => 4],
            ['marca' => 'Honor', 'nombre' => 'Honor X8b', 'costo' => 195.00, 'precio' => 259.00, 'stock' => 4],

            // Realme
            ['marca' => 'Realme', 'nombre' => 'GT 6', 'costo' => 470.00, 'precio' => 599.00, 'stock' => 3],
            ['marca' => 'Realme', 'nombre' => '13 Pro+', 'costo' => 340.00, 'precio' => 439.00, 'stock' => 4],
            ['marca' => 'Realme', 'nombre' => 'C67', 'costo' => 140.00, 'precio' => 189.00, 'stock' => 5],

            // Tecno
            ['marca' => 'Tecno', 'nombre' => 'Camon 30 Premier', 'costo' => 350.00, 'precio' => 449.00, 'stock' => 3],
            ['marca' => 'Tecno', 'nombre' => 'Spark 20 Pro+', 'costo' => 180.00, 'precio' => 239.00, 'stock' => 5],

            // Infinix
            ['marca' => 'Infinix', 'nombre' => 'GT 20 Pro', 'costo' => 290.00, 'precio' => 379.00, 'stock' => 4],
            ['marca' => 'Infinix', 'nombre' => 'Note 40 Pro+', 'costo' => 240.00, 'precio' => 319.00, 'stock' => 4],

            // ---- Ampliación de catálogo: más modelos por marca ----

            // Apple
            ['marca' => 'Apple', 'nombre' => 'iPhone 16e', 'costo' => 640.00, 'precio' => 799.00, 'stock' => 4],
            ['marca' => 'Apple', 'nombre' => 'iPhone 15 Pro', 'costo' => 780.00, 'precio' => 979.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 14 Pro Max', 'costo' => 720.00, 'precio' => 899.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 14 Plus', 'costo' => 560.00, 'precio' => 709.00, 'stock' => 3],
            ['marca' => 'Apple', 'nombre' => 'iPhone 13 mini', 'costo' => 360.00, 'precio' => 459.00, 'stock' => 2],

            // Samsung
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S25 Ultra', 'costo' => 1010.00, 'precio' => 1279.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S25+', 'costo' => 780.00, 'precio' => 979.00, 'stock' => 3],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy S25', 'costo' => 620.00, 'precio' => 779.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A56', 'costo' => 300.00, 'precio' => 389.00, 'stock' => 5],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A36', 'costo' => 220.00, 'precio' => 289.00, 'stock' => 5],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy A26', 'costo' => 170.00, 'precio' => 229.00, 'stock' => 6],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy M55', 'costo' => 210.00, 'precio' => 279.00, 'stock' => 4],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy Z Fold5', 'costo' => 1150.00, 'precio' => 1449.00, 'stock' => 2],
            ['marca' => 'Samsung', 'nombre' => 'Galaxy Z Flip5', 'costo' => 700.00, 'precio' => 879.00, 'stock' => 3],

            // Xiaomi
            ['marca' => 'Xiaomi', 'nombre' => 'Xiaomi 15 Ultra', 'costo' => 900.00, 'precio' => 1149.00, 'stock' => 2],
            ['marca' => 'Xiaomi', 'nombre' => 'Xiaomi 15', 'costo' => 600.00, 'precio' => 759.00, 'stock' => 3],
            ['marca' => 'Xiaomi', 'nombre' => 'Xiaomi 14T Pro', 'costo' => 480.00, 'precio' => 609.00, 'stock' => 3],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi Note 14 5G', 'costo' => 210.00, 'precio' => 269.00, 'stock' => 5],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi Note 13', 'costo' => 170.00, 'precio' => 219.00, 'stock' => 5],
            ['marca' => 'Xiaomi', 'nombre' => 'Poco X7 Pro', 'costo' => 300.00, 'precio' => 389.00, 'stock' => 4],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi A5', 'costo' => 85.00, 'precio' => 119.00, 'stock' => 6],
            ['marca' => 'Xiaomi', 'nombre' => 'Redmi 13C', 'costo' => 100.00, 'precio' => 139.00, 'stock' => 5],

            // Motorola
            ['marca' => 'Motorola', 'nombre' => 'Edge 60 Pro', 'costo' => 470.00, 'precio' => 599.00, 'stock' => 3],
            ['marca' => 'Motorola', 'nombre' => 'Razr 60 Ultra', 'costo' => 850.00, 'precio' => 1069.00, 'stock' => 2],
            ['marca' => 'Motorola', 'nombre' => 'Moto G Power 5G', 'costo' => 190.00, 'precio' => 249.00, 'stock' => 5],
            ['marca' => 'Motorola', 'nombre' => 'Moto G75 5G', 'costo' => 240.00, 'precio' => 309.00, 'stock' => 4],
            ['marca' => 'Motorola', 'nombre' => 'Moto E14', 'costo' => 90.00, 'precio' => 129.00, 'stock' => 6],
            ['marca' => 'Motorola', 'nombre' => 'Moto G04', 'costo' => 80.00, 'precio' => 109.00, 'stock' => 5],

            // Honor
            ['marca' => 'Honor', 'nombre' => 'Magic7 Pro', 'costo' => 780.00, 'precio' => 979.00, 'stock' => 2],
            ['marca' => 'Honor', 'nombre' => 'Honor 400 Pro', 'costo' => 450.00, 'precio' => 569.00, 'stock' => 3],
            ['marca' => 'Honor', 'nombre' => 'Honor 200 Lite', 'costo' => 230.00, 'precio' => 299.00, 'stock' => 4],
            ['marca' => 'Honor', 'nombre' => 'Magic V3', 'costo' => 1200.00, 'precio' => 1499.00, 'stock' => 2],

            // Realme
            ['marca' => 'Realme', 'nombre' => 'GT 7 Pro', 'costo' => 520.00, 'precio' => 659.00, 'stock' => 3],
            ['marca' => 'Realme', 'nombre' => 'Realme 14 Pro+', 'costo' => 330.00, 'precio' => 429.00, 'stock' => 4],
            ['marca' => 'Realme', 'nombre' => 'Realme 12 Pro', 'costo' => 260.00, 'precio' => 339.00, 'stock' => 4],
            ['marca' => 'Realme', 'nombre' => 'Narzo 70 Pro', 'costo' => 220.00, 'precio' => 289.00, 'stock' => 4],

            // Tecno
            ['marca' => 'Tecno', 'nombre' => 'Camon 40 Premier', 'costo' => 370.00, 'precio' => 479.00, 'stock' => 3],
            ['marca' => 'Tecno', 'nombre' => 'Pova 6 Pro', 'costo' => 210.00, 'precio' => 279.00, 'stock' => 4],
            ['marca' => 'Tecno', 'nombre' => 'Spark 20', 'costo' => 130.00, 'precio' => 179.00, 'stock' => 5],

            // Infinix
            ['marca' => 'Infinix', 'nombre' => 'Zero 40', 'costo' => 260.00, 'precio' => 339.00, 'stock' => 3],
            ['marca' => 'Infinix', 'nombre' => 'Hot 50 Pro+', 'costo' => 170.00, 'precio' => 229.00, 'stock' => 5],

            // ---- Ampliación de catálogo: marcas nuevas ----

            // Huawei
            ['marca' => 'Huawei', 'nombre' => 'Pura 70 Ultra', 'costo' => 780.00, 'precio' => 999.00, 'stock' => 2],
            ['marca' => 'Huawei', 'nombre' => 'Mate 60 Pro', 'costo' => 700.00, 'precio' => 899.00, 'stock' => 2],
            ['marca' => 'Huawei', 'nombre' => 'Nova 12i', 'costo' => 190.00, 'precio' => 249.00, 'stock' => 4],

            // ZTE
            ['marca' => 'ZTE', 'nombre' => 'Axon 50 Ultra', 'costo' => 520.00, 'precio' => 659.00, 'stock' => 2],
            ['marca' => 'ZTE', 'nombre' => 'Blade A73', 'costo' => 90.00, 'precio' => 129.00, 'stock' => 5],

        ];
    }

    public function run(): void
    {
        foreach (self::catalogDefinitions() as $modelIndex => $entry) {
            $modelo = Modelo::firstOrCreate([
                'marca' => $entry['marca'],
                'nombre' => $entry['nombre'],
            ]);

            for ($unitIndex = 1; $unitIndex <= $entry['stock']; $unitIndex++) {
                // Deterministic 15-digit IMEI keeps repeated seed runs idempotent.
                $imei = sprintf('35%06d%05d%02d', $modelIndex + 1, $unitIndex, 99);

                Unidad::firstOrCreate(
                    ['imei' => $imei],
                    [
                        'modelo_id' => $modelo->id,
                        'costo' => $entry['costo'],
                        'precio' => $entry['precio'],
                        'estado' => EstadoUnidad::Disponible,
                    ],
                );
            }
        }
    }
}
