import { openai, AI_CONFIG } from '../config/openai';
import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import xlsx from 'xlsx';
import axios from 'axios';
import * as cheerio from 'cheerio';

export class AIService {
  /**
   * Extract text from PDF
   */
  async extractTextFromPDF(filePath: string): Promise<string> {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  }

  /**
   * Extract text from DOCX
   */
  async extractTextFromDOCX(filePath: string): Promise<string> {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  /**
   * Extract text from XLSX
   */
  async extractTextFromXLSX(filePath: string): Promise<string> {
    const workbook = xlsx.readFile(filePath);
    let text = '';

    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      text += xlsx.utils.sheet_to_txt(sheet) + '\n\n';
    });

    return text;
  }

  /**
   * Extract text from URL
   */
  async extractTextFromURL(url: string): Promise<string> {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OnboardingBot/1.0)',
        },
      });

      const $ = cheerio.load(response.data);
      
      // Remove script and style tags
      $('script, style').remove();
      
      // Get text content
      const text = $('body').text().trim();
      return text.replace(/\s+/g, ' ').substring(0, 10000); // Limit to 10k chars
    } catch (error) {
      console.error('URL extraction error:', error);
      throw new Error('Failed to extract content from URL');
    }
  }

  /**
   * Analyze image using GPT-4 Vision
   */
  async analyzeImage(filePath: string): Promise<string> {
    try {
      const imageBuffer = fs.readFileSync(filePath);
      const base64Image = imageBuffer.toString('base64');
      const ext = filePath.split('.').pop()?.toLowerCase();
      const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

      const response = await openai.chat.completions.create({
        model: AI_CONFIG.visionModel,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Describe this image in detail. Focus on key elements, objects, text, branding, and overall purpose.',
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
      });

      return response.choices[0]?.message?.content || 'Unable to analyze image';
    } catch (error) {
      console.error('Image analysis error:', error);
      throw new Error('Failed to analyze image');
    }
  }

  /**
   * Generate AI summary from text
   */
  async generateSummary(text: string, context: string = ''): Promise<string> {
    try {
      const prompt = context
        ? `Summarize the following ${context}:\n\n${text}`
        : `Provide a concise summary of the following text:\n\n${text}`;

      const response = await openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that creates concise, informative summaries.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: AI_CONFIG.maxTokens,
        temperature: AI_CONFIG.temperature,
      });

      return response.choices[0]?.message?.content || 'Unable to generate summary';
    } catch (error) {
      console.error('Summary generation error:', error);
      throw new Error('Failed to generate summary');
    }
  }

  /**
   * Generate detailed description
   */
  async generateDescription(text: string, fileType: string): Promise<string> {
    try {
      const prompt = `Analyze this ${fileType} content and provide a detailed description including:
- Main topics and themes
- Key information and insights
- Purpose and context
- Notable details

Content:
${text}`;

      const response = await openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert at analyzing documents and providing detailed, structured descriptions.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: AI_CONFIG.maxTokens,
        temperature: AI_CONFIG.temperature,
      });

      return response.choices[0]?.message?.content || 'Unable to generate description';
    } catch (error) {
      console.error('Description generation error:', error);
      throw new Error('Failed to generate description');
    }
  }

  /**
   * Extract keywords from text
   */
  async extractKeywords(text: string): Promise<string[]> {
    try {
      const response = await openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages: [
          {
            role: 'system',
            content: 'Extract 5-10 key terms or phrases from the text. Return as a JSON array of strings.',
          },
          {
            role: 'user',
            content: text.substring(0, 5000),
          },
        ],
        max_tokens: 200,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content || '[]';
      try {
        return JSON.parse(content);
      } catch {
        // If not valid JSON, split by commas
        return content.split(',').map((k) => k.trim()).filter(Boolean);
      }
    } catch (error) {
      console.error('Keyword extraction error:', error);
      return [];
    }
  }

  /**
   * Process file based on type
   */
  async processFile(filePath: string, fileType: string, mimeType: string): Promise<{
    text: string;
    summary: string;
    description: string;
    keywords: string[];
    metadata: any;
  }> {
    let text = '';
    let metadata: any = {};

    try {
      // Extract text based on file type
      switch (fileType) {
        case 'pdf':
          text = await this.extractTextFromPDF(filePath);
          metadata.pageCount = text.split('\f').length;
          break;

        case 'docx':
          text = await this.extractTextFromDOCX(filePath);
          break;

        case 'xlsx':
          text = await this.extractTextFromXLSX(filePath);
          break;

        case 'image':
          text = await this.analyzeImage(filePath);
          metadata.isImage = true;
          break;

        default:
          throw new Error(`Unsupported file type: ${fileType}`);
      }

      // Count words
      metadata.wordCount = text.split(/\s+/).length;

      // Generate AI analysis
      const [summary, description, keywords] = await Promise.all([
        this.generateSummary(text.substring(0, 8000), fileType),
        this.generateDescription(text.substring(0, 8000), fileType),
        this.extractKeywords(text.substring(0, 5000)),
      ]);

      return {
        text: text.substring(0, 10000), // Store first 10k chars
        summary,
        description,
        keywords,
        metadata,
      };
    } catch (error) {
      console.error('File processing error:', error);
      throw error;
    }
  }

  /**
   * Process URL content
   */
  async processURL(url: string): Promise<{
    text: string;
    summary: string;
    description: string;
    keywords: string[];
  }> {
    try {
      const text = await this.extractTextFromURL(url);
      const [summary, description, keywords] = await Promise.all([
        this.generateSummary(text, 'webpage'),
        this.generateDescription(text, 'webpage'),
        this.extractKeywords(text),
      ]);

      return {
        text: text.substring(0, 10000),
        summary,
        description,
        keywords,
      };
    } catch (error) {
      console.error('URL processing error:', error);
      throw error;
    }
  }
}

export const aiService = new AIService();
