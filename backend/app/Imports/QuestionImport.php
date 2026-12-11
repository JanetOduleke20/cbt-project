<?php

namespace App\Imports;

use App\Models\Question;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class QuestionImport implements ToCollection, WithHeadingRow
{
    public $data;

    /**
    * @param Collection $rows
    */
    public function collection(Collection $rows)
    {
        $this->data = $rows
            ->filter(function ($row) {
                // Stop importing when we encounter an empty question field
                // or when all essential fields are empty
                return !empty($row['question']) || 
                       !empty($row['option_a']) || 
                       !empty($row['option_b']) || 
                       !empty($row['option_c']) || 
                       !empty($row['option_d']);
            })
            ->map(function ($row) {
                return [
                    'instruction_text' => $row['instruction_text'] ?? null,
                    'question' => $row['question'],
                    'option_a' => $row['option_a'],
                    'option_b' => $row['option_b'],
                    'option_c' => $row['option_c'],
                    'option_d' => $row['option_d'],
                    'answer' => $row['answer'],
                    'point' => $row['point'],
                ];
            });
    }
}
