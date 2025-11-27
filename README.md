GeniusCraft Next.js - production-ready package.

Deploy steps:
1. Upload project to Vercel (import from Git or upload zip).
2. Add environment variables:
   - STRIPE_SECRET_KEY
   - STRIPE_WEBHOOK_SECRET
   - STRIPE_BASIC_PLAN_ID
   - STRIPE_PRO_PLAN_ID
   - STRIPE_STUDIO_PLAN_ID
   - UPSTASH_REDIS_REST_URL
   - UPSTASH_REDIS_REST_TOKEN
   - HUGGINGFACE_TOKEN
   - HF_MODEL (optional)
   - HF_MODEL_EDIT (optional)
   - NEXT_PUBLIC_SITE_URL (optional)
3. Deploy and test using Stripe test mode (card 4242 4242 4242 4242).

Notes:
- The edit endpoint expects a base64 image in the request and will call the HF inference router with the image embedded in inputs. Depending on model selection you may need to adjust the edit endpoint to match model API.
