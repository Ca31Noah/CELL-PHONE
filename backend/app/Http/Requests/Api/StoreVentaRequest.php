<?php

namespace App\Http\Requests\Api;

use App\Enums\MetodoPago;
use App\Models\Unidad;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreVentaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_array($this->input('unidad_ids'))) {
            $this->merge([
                'unidad_ids' => array_values(array_map('intval', $this->input('unidad_ids'))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'unidad_ids' => ['required', 'array', 'min:1'],
            'unidad_ids.*' => ['integer', 'distinct', 'exists:unidades,id'],
            'pagos' => ['required', 'array', 'min:1'],
            'pagos.*.metodo' => ['required', Rule::enum(MetodoPago::class)],
            'pagos.*.monto' => ['required', 'numeric', 'min:0.01'],
            'pagos.*.referencia' => ['nullable', 'string', 'max:100'],
        ];
    }

    /**
     * A sale is paid in full: payments must add up exactly to the units' prices.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $total = Unidad::query()
                    ->whereIn('id', $this->input('unidad_ids'))
                    ->sum('precio');

                $totalCents = (int) round((float) $total * 100);
                $pagadoCents = collect($this->input('pagos'))
                    ->sum(fn (array $pago): int => (int) round((float) $pago['monto'] * 100));

                if ($pagadoCents !== $totalCents) {
                    $validator->errors()->add(
                        'pagos',
                        'Los pagos deben cubrir exactamente el total de la venta.',
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'unidad_ids.*.exists' => 'Uno de los equipos no existe.',
            'unidad_ids.*.distinct' => 'No se puede vender el mismo equipo dos veces.',
            'pagos.*.metodo' => 'El método de pago no es válido.',
            'pagos.*.monto' => 'Cada pago debe tener un monto mayor a cero.',
        ];
    }
}
