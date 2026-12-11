<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SubjectsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subjects = [
            ['subject' => 'Mathematics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'English Language', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Physics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Chemistry', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Biology', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Computer Science', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Geography', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'History', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Economics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Literature', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Government', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Civic Education', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Agricultural Science', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Commerce', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Accounting', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Further Mathematics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Statistics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Technical Drawing', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Food and Nutrition', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Home Management', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Clothing and Textiles', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Fine Arts', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Music', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'French', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Arabic', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Igbo', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Yoruba', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Hausa', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Christian Religious Studies', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Islamic Religious Studies', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Physical Education', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Health Education', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Auto Mechanics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Building Construction', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Metalwork', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Woodwork', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Electrical Installation and Maintenance', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Electronics', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Store Management', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Insurance', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Office Practice', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Marketing', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Fisheries', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Animal Husbandry', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Data Processing', 'created_at' => now(), 'updated_at' => now()],
            ['subject' => 'Tourism', 'created_at' => now(), 'updated_at' => now()],
        ];

        DB::table('subjects')->insert($subjects);
    }
}
