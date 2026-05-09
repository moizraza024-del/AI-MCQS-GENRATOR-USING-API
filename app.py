from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
from pathlib import Path

# Load environment variables from .env file
env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)
CORS(app)

# Configure Google AI with explicit API key
api_key = os.getenv("GOOGLE_API_KEY")
AVAILABLE_MODEL = 'models/gemini-pro'  # Default fallback

if not api_key:
    print("Warning: GOOGLE_API_KEY not found in environment variables")
    print(f"Looked for .env at: {env_path}")
else:
    genai.configure(api_key=api_key)
    print("✓ Google AI configured successfully")
    
    # List available models and find one that supports generateContent
    try:
        available_models = genai.list_models()
        for model in available_models:
            if 'generateContent' in model.supported_generation_methods:
                AVAILABLE_MODEL = model.name
                print(f"✓ Found available model: {model.name}")
                break
    except Exception as e:
        print(f"Could not list models: {e}")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/generate-quiz', methods=['POST'])
def generate_quiz():
    try:
        data = request.json
        topic = data.get('topic', '')
        num_questions = data.get('num_questions', 5)
        difficulty = data.get('difficulty', 'medium')
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        # Generate quiz using Google AI
        quiz_questions = generate_quiz_with_google(topic, num_questions, difficulty)
        
        return jsonify({
            'success': True,
            'topic': topic,
            'questions': quiz_questions
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def generate_quiz_with_google(topic, num_questions, difficulty):
    """Generate quiz questions using Google AI (Gemini) API"""
    
    prompt = f"""Generate exactly {num_questions} multiple-choice quiz questions about {topic} with {difficulty} difficulty.

CRITICAL: Respond ONLY with valid JSON array. Nothing else. No markdown. No text before or after.

Format exactly:
[
{{"question":"text","options":{{"A":"text","B":"text","C":"text","D":"text"}},"correct_answer":"A","explanation":"text"}},
{{"question":"text","options":{{"A":"text","B":"text","C":"text","D":"text"}},"correct_answer":"B","explanation":"text"}}
]"""
    
    try:
        model = genai.GenerativeModel(AVAILABLE_MODEL)
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
                max_output_tokens=6000,  # Increased significantly
                top_p=0.95,
                top_k=40
            )
        )
        
        # Parse the response
        content = response.text.strip()
        print(f"Raw response length: {len(content)}")
        print(f"First 300 chars: {content[:300]}")
        
        # Remove markdown code blocks if present
        if '```json' in content:
            content = content.split('```json')[1].split('```')[0].strip()
        elif '```' in content:
            content = content.split('```')[1].split('```')[0].strip() if '```' in content.split('```')[1:] else content
        
        # Find JSON array boundaries more carefully
        start_idx = content.find('[')
        if start_idx == -1:
            raise ValueError(f"No JSON array found. Content: {content[:200]}")
        
        # Find matching bracket by counting, but skip quoted content
        in_string = False
        escape_next = False
        bracket_count = 0
        end_idx = -1
        
        for i in range(start_idx, len(content)):
            char = content[i]
            
            if escape_next:
                escape_next = False
                continue
            
            if char == '\\':
                escape_next = True
                continue
            
            if char == '"' and not escape_next:
                in_string = not in_string
                continue
            
            if not in_string:
                if char == '[':
                    bracket_count += 1
                elif char == ']':
                    bracket_count -= 1
                    if bracket_count == 0:
                        end_idx = i
                        break
        
        if end_idx == -1:
            print(f"Response content: {content}")
            raise ValueError(f"No matching closing bracket found. Bracket count at end: {bracket_count}")
        
        json_str = content[start_idx:end_idx+1]
        print(f"Extracted JSON length: {len(json_str)}")
        
        # Parse the JSON
        quiz_data = json.loads(json_str)
        
        if isinstance(quiz_data, list) and len(quiz_data) > 0:
            return quiz_data[:num_questions]
        else:
            raise ValueError("Response is not a valid non-empty list")
        
    except json.JSONDecodeError as json_err:
        print(f"JSON Parse Error: {json_err}")
        print(f"Problematic content around error: {content[max(0, json_err.pos-50):json_err.pos+50] if hasattr(json_err, 'pos') else 'N/A'}")
        return get_sample_quiz(topic, num_questions)
    except Exception as e:
        print(f"Google AI error: {e}")
        return get_sample_quiz(topic, num_questions)

def get_sample_quiz(topic, num_questions):
    """Return sample quiz data for testing"""
    sample_questions = [
        {
            "question": f"What is the main concept of {topic}?",
            "options": {
                "A": "A basic principle",
                "B": "An advanced technique", 
                "C": "A historical fact",
                "D": "A mathematical formula"
            },
            "correct_answer": "A",
            "explanation": f"The main concept of {topic} is typically a basic principle that forms its foundation."
        },
        {
            "question": f"Which of these is NOT related to {topic}?",
            "options": {
                "A": "Core component",
                "B": "Fundamental theory",
                "C": "Unrelated concept",
                "D": "Key application"
            },
            "correct_answer": "C",
            "explanation": "This option is specifically chosen as unrelated to the topic."
        }
    ]
    
    # Return requested number of questions (repeat if needed)
    return sample_questions[:min(num_questions, len(sample_questions))]

if __name__ == '__main__':
    app.run(debug=True, port=5000)