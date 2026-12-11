
import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';

const reportSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  category: z.enum([
    'Air Pollution',
    'Water Contamination',
    'Improper Waste Disposal',
    'Noise Pollution',
    'Other',
  ]),
  location: z.string().trim().min(3).max(150),
  description: z.string().trim().min(20).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;

try {
  body = await request.json();
} catch {
  return NextResponse.json(
    {
      success: false,
      error: 'Invalid JSON request body.',
    },
    { status: 400 }
  );
}

const result = reportSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please check your report details.',
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.REPORT_TO_EMAIL;

    if (!apiKey || !from || !to) {
      console.error('Environmental reporting email configuration is missing.');

      return NextResponse.json(
        {
          success: false,
          error: 'Reporting service is temporarily unavailable.',
        },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const report = result.data;

    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: report.email,
      subject: `EcoTrack Environmental Report: ${report.category}`,
      text: `
NEW ENVIRONMENTAL INCIDENT REPORT

Reporter: ${report.name}
Email: ${report.email}
Category: ${report.category}
Location: ${report.location}

Description:
${report.description}

Submitted: ${new Date().toISOString()}

Note: This report is user-submitted and has not yet been independently verified.
      `,
    });

    if (error) {
      console.error('Resend delivery error:', error);

      return NextResponse.json(
        {
          success: false,
          error: 'Unable to deliver your report. Please try again.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Your environmental report was submitted successfully.',
        reportId: data?.id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Environmental report API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Unable to process your report.',
      },
      { status: 500 }
    );
  }
}
