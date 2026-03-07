-- Allow uploads and public read for the product-images Storage bucket (anon key).
-- Run this after creating the bucket "product-images" in the Dashboard (Storage → New bucket, name: product-images, Public: on).

-- Allow anyone (anon + authenticated) to upload into product-images
CREATE POLICY "Allow uploads to product-images"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'product-images');

-- Allow anyone to read from product-images (so getPublicUrl() works)
CREATE POLICY "Allow public read product-images"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');
