import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { DATA_DIR } from '@/lib/catalog';
import { parseFlexibleBody } from '@/lib/http-helpers';
import { shopifyAdminFetch } from '@/lib/shopify/client';
import { isAdminConfigured } from '@/lib/shopify/config';

export const dynamic = 'force-dynamic';

const WARRANTY_TAG = 'warranty-registered';

type UserError = { field: string[] | null; message: string };
type CustomerNode = { id: string; email: string | null; note?: string | null; tags?: string[] };

interface CustomerCreateResult {
  customerCreate: { customer: CustomerNode | null; userErrors: UserError[] };
}
interface CustomerLookupResult {
  customers: { nodes: CustomerNode[] };
}
interface CustomerUpdateResult {
  customerUpdate: { customer: CustomerNode | null; userErrors: UserError[] };
}

const CUSTOMER_CREATE = /* GraphQL */ `
  mutation WarrantyCustomerCreate($input: CustomerInput!) {
    customerCreate(input: $input) {
      customer { id email tags }
      userErrors { field message }
    }
  }
`;

const CUSTOMER_BY_EMAIL = /* GraphQL */ `
  query WarrantyCustomerByEmail($query: String!) {
    customers(first: 1, query: $query) {
      nodes { id email note tags }
    }
  }
`;

const CUSTOMER_UPDATE = /* GraphQL */ `
  mutation WarrantyCustomerUpdate($input: CustomerInput!) {
    customerUpdate(input: $input) {
      customer { id email tags }
      userErrors { field message }
    }
  }
`;

export async function POST(request: NextRequest) {
  try {
    const body = await parseFlexibleBody(request);
    const entry = {
      ...body,
      submittedAt: new Date().toISOString(),
    };

    if (isAdminConfigured() && body.email) {
      const email = String(body.email).trim();
      const warrantyNote = `Warranty Registration: ${JSON.stringify(entry)}`;
      try {
        const created = await shopifyAdminFetch<CustomerCreateResult>({
          query: CUSTOMER_CREATE,
          variables: {
            input: {
              email,
              firstName: String(body.name || 'Customer'),
              note: warrantyNote,
              tags: [WARRANTY_TAG],
            },
          },
        });

        const createErrors = created.customerCreate.userErrors;
        if (created.customerCreate.customer && createErrors.length === 0) {
          return NextResponse.json({
            ok: true,
            mode: 'shopify-admin',
            action: 'created',
            customer: created.customerCreate.customer,
          });
        }

        const emailTaken = createErrors.some(
          (e) =>
            /taken|already|exists/i.test(e.message) &&
            (!e.field || e.field.some((f) => /email/i.test(f)) || /email/i.test(e.message))
        );
        if (!emailTaken) {
          return NextResponse.json(
            { ok: false, error: createErrors.map((e) => e.message).join('; ') || 'customerCreate failed' },
            { status: 422 }
          );
        }

        // Repeat customer: find them by email and append the registration to their note/tags.
        const lookup = await shopifyAdminFetch<CustomerLookupResult>({
          query: CUSTOMER_BY_EMAIL,
          variables: { query: `email:${JSON.stringify(email)}` },
        });
        const existing = lookup.customers.nodes[0];
        if (!existing) {
          return NextResponse.json(
            { ok: false, error: 'Customer email already exists but could not be looked up.' },
            { status: 409 }
          );
        }

        const tags = Array.from(new Set([...(existing.tags || []), WARRANTY_TAG]));
        const note = [existing.note, warrantyNote].filter(Boolean).join('\n\n');
        const updated = await shopifyAdminFetch<CustomerUpdateResult>({
          query: CUSTOMER_UPDATE,
          variables: { input: { id: existing.id, note, tags } },
        });
        const updateErrors = updated.customerUpdate.userErrors;
        if (updateErrors.length > 0 || !updated.customerUpdate.customer) {
          return NextResponse.json(
            { ok: false, error: updateErrors.map((e) => e.message).join('; ') || 'customerUpdate failed' },
            { status: 422 }
          );
        }
        return NextResponse.json({
          ok: true,
          mode: 'shopify-admin',
          action: 'updated',
          customer: updated.customerUpdate.customer,
        });
      } catch (e) {
        return NextResponse.json(
          { ok: false, error: e instanceof Error ? e.message : 'Admin sync failed' },
          { status: 502 }
        );
      }
    }

    const logFile = path.join(DATA_DIR, '.warranties.json');
    const existing = fs.existsSync(logFile) ? (JSON.parse(fs.readFileSync(logFile, 'utf8')) as unknown[]) : [];
    existing.push(entry);
    fs.writeFileSync(logFile, JSON.stringify(existing, null, 2), 'utf8');

    return NextResponse.json({ ok: true, mode: 'local-mirror', entry });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to process warranty submission' },
      { status: 500 }
    );
  }
}
