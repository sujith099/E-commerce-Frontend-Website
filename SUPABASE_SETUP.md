# Supabase Integration Setup Guide

This guide will help you set up Supabase backend integration for your e-commerce website.

## Prerequisites

- A Supabase account (sign up at [supabase.com](https://supabase.com))
- Basic understanding of SQL and JavaScript

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: E-commerce Website
   - **Database Password**: Choose a strong password
   - **Region**: Select the closest region to your users
5. Click "Create new project"
6. Wait for the project to be set up (usually takes 1-2 minutes)

## Step 2: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Anon public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Configure Your Application

1. Open `js/supabase-config.js` in your project
2. Replace the placeholder values:
   ```javascript
   const SUPABASE_URL = 'https://your-project-id.supabase.co';
   const SUPABASE_ANON_KEY = 'your-anon-public-key-here';
   ```

## Step 4: Set Up the Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `database-schema.sql` from your project
3. Paste it into the SQL Editor
4. Click **Run** to execute the schema

This will create:
- Products table with sample data
- Users table (extends Supabase auth)
- Cart items table
- Orders and order items tables
- Row Level Security policies
- Necessary indexes and triggers

## Step 5: Configure Authentication

1. In your Supabase dashboard, go to **Authentication** > **Settings**
2. Configure the following settings:

### Email Settings
- **Enable email confirmations**: Turn ON (recommended)
- **Enable email change confirmations**: Turn ON (recommended)
- **Secure email change**: Turn ON (recommended)

### URL Configuration
- **Site URL**: `http://localhost:8000` (for development)
- **Redirect URLs**: Add your production domain when deploying

### Email Templates (Optional)
Customize the email templates for:
- Confirm signup
- Reset password
- Email change confirmation

## Step 6: Test the Integration

1. Start your local development server:
   ```bash
   python -m http.server 8000
   ```

2. Open `http://localhost:8000` in your browser

3. Test the following features:
   - **Sign up**: Create a new account
   - **Email confirmation**: Check your email and confirm
   - **Sign in**: Log in with your credentials
   - **Products**: Verify products load from Supabase
   - **Cart**: Add items to cart (requires authentication)
   - **Real-time updates**: Open multiple browser tabs to test real-time sync

## Step 7: Enable Real-time (Optional)

1. In your Supabase dashboard, go to **Database** > **Replication**
2. Enable replication for the tables you want real-time updates:
   - `products`
   - `cart_items`
   - `orders`

## Troubleshooting

### Common Issues

**1. "Invalid API key" error**
- Double-check your `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `supabase-config.js`
- Make sure there are no extra spaces or quotes

**2. "Row Level Security" errors**
- Ensure you've run the complete database schema
- Check that RLS policies are properly set up

**3. Authentication not working**
- Verify email confirmation is set up correctly
- Check the browser console for detailed error messages

**4. Products not loading**
- Ensure the products table has data (sample data is included in the schema)
- Check the browser console for API errors

**5. Cart not working**
- Make sure you're signed in (cart requires authentication)
- Verify the cart_items table and policies are set up correctly

### Development vs Production

**For Development:**
- Use `http://localhost:8000` as your site URL
- Email confirmations will work with real email addresses

**For Production:**
- Update the site URL to your production domain
- Add your production domain to redirect URLs
- Consider setting up custom SMTP for email delivery
- Enable additional security features

## Security Best Practices

1. **Never expose your service role key** - only use the anon public key in frontend code
2. **Use Row Level Security** - the schema includes RLS policies for data protection
3. **Validate data on the client and server side**
4. **Use HTTPS in production**
5. **Regularly update your dependencies**

## Next Steps

1. **Customize the schema** - Add additional fields or tables as needed
2. **Implement order processing** - Add payment integration and order management
3. **Add product management** - Create admin interface for managing products
4. **Optimize performance** - Add caching and optimize queries
5. **Deploy to production** - Use services like Vercel, Netlify, or your preferred hosting

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Review the Supabase documentation: [supabase.com/docs](https://supabase.com/docs)
3. Check the Supabase community: [github.com/supabase/supabase/discussions](https://github.com/supabase/supabase/discussions)

## Migration from Local Storage

The new Supabase integration replaces the previous local storage implementation:

- **Authentication**: Now uses Supabase Auth instead of local storage
- **Products**: Loaded from Supabase database with real-time updates
- **Cart**: Stored in Supabase with user association
- **User data**: Properly managed with Supabase user profiles

Existing local storage data will not be automatically migrated. Users will need to create new accounts and re-add items to their carts.