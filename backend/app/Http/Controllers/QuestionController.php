<?php

namespace App\Http\Controllers;

use App\Imports\QuestionImport;
use App\Models\Question;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\Storage;
use Exception;

class QuestionController extends Controller
{
    public function uploadQuestion(Request $request)  {
        $request->validate([
            'file' => 'required_without:driveLink',
            'driveLink' => 'required_without:file|string',
            'examType' => 'required|string',
            'subject' => 'required|string',
            'year' => 'required'
        ]);

        $import = new QuestionImport();
        $filePath = null;
        $isTemporaryFile = false;

        try {
            // Check if it's a Google Drive link
            if ($request->has('driveLink') && !empty($request->driveLink)) {
                $googleDriveLink = $request->driveLink;
                
                // Extract file ID from Google Drive link
                $fileId = $this->extractGoogleDriveFileId($googleDriveLink);
                
                if (!$fileId) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Invalid Google Drive link. Could not extract file ID.'
                    ], 400);
                }

                // Download file from Google Drive
                $filePath = $this->downloadFromGoogleDrive($fileId);
                $isTemporaryFile = true;
                
                Excel::import($import, $filePath);
            } else {
                // Handle direct file upload
                $request->validate([
                    'file' => 'mimes:xlsx,xls,csv'
                ]);
                
                Excel::import($import, $request->file('file'));
            }

            $questions = $import->data;

            // Clean up temporary file if it was downloaded from Google Drive
            if ($isTemporaryFile && $filePath && file_exists($filePath)) {
                unlink($filePath);
            }

            // Upload questions to database
            foreach ($questions as $question) {
                Question::create([
                    'exam_type' => $request->examType,
                    'subject' => $request->subject,
                    'year' => $request->year,
                    'instruction_text' => $question['instruction_text'] || '',
                    'question' => $question['question'],
                    'option_a' => $question['option_a'],
                    'option_b' => $question['option_b'],
                    'option_c' => $question['option_c'],
                    'option_d' => $question['option_d'],
                    'answer' => $question['answer'],
                    'point' => $question['point'] || 1,

                ]);
            }


            return response()->json([
                'status' => true,
                'message' => 'Questions uploaded successfully',
                'count' => count($questions),
            ], 200);

        } catch (Exception $e) {
            // Clean up temporary file in case of error
            if ($isTemporaryFile && $filePath && file_exists($filePath)) {
                unlink($filePath);
            }

            return response()->json([
                'status' => false,
                'message' => 'Error importing questions: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Extract file ID from various Google Drive URL formats
     */
    private function extractGoogleDriveFileId($url)
    {
        // Pattern 1: /file/d/{FILE_ID}/
        if (preg_match('/\/file\/d\/([a-zA-Z0-9_-]+)/', $url, $matches)) {
            return $matches[1];
        }
        
        // Pattern 2: /open?id={FILE_ID}
        if (preg_match('/[\?&]id=([a-zA-Z0-9_-]+)/', $url, $matches)) {
            return $matches[1];
        }
        
        // Pattern 3: /d/{FILE_ID}/
        if (preg_match('/\/d\/([a-zA-Z0-9_-]+)/', $url, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Download file from Google Drive using file ID
     */
    private function downloadFromGoogleDrive($fileId)
    {
        // Create direct download URL
        $downloadUrl = "https://drive.google.com/uc?export=download&id={$fileId}";
        
        // Initialize cURL
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $downloadUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
        
        $fileContent = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200 || !$fileContent) {
            throw new Exception('Failed to download file from Google Drive. Please ensure the file is publicly accessible.');
        }

        // Check if response is HTML (error page) instead of actual file
        if (stripos($fileContent, '<!DOCTYPE html>') !== false || stripos($fileContent, '<html') !== false) {
            throw new Exception('Could not download file. Make sure the Google Drive link is set to "Anyone with the link can view".');
        }

        // Save to temporary file
        $tempFileName = 'temp_import_' . uniqid() . '.xlsx';
        $tempFilePath = storage_path('app/temp/' . $tempFileName);
        
        // Ensure temp directory exists
        if (!file_exists(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0755, true);
        }

        file_put_contents($tempFilePath, $fileContent);

        return $tempFilePath;
    }

    public function fetchQuestions(Request $request)  {
        $questions = Question::get();

        return response()->json([
            'status' => true,
            'questions' => $questions
        ]);
    }
}
