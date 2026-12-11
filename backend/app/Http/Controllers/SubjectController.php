<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function fetchSubjects()  {
        $subjects = Subject::get();

        return response()->json([
            'subjects' => $subjects
        ]);
    }
}
