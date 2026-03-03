import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import RatingStars from './RatingStars';
import { useCreateReview } from '../../hooks/useQueries';
import { toast } from 'sonner';

interface ReviewFormProps {
  productId: bigint;
}

export default function ReviewForm({ productId }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const createReview = useCreateReview();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      toast.error('Please write a review');
      return;
    }

    try {
      await createReview.mutateAsync({
        productId,
        rating: BigInt(rating),
        comment: comment.trim(),
      });
      toast.success('Review submitted successfully!');
      setComment('');
      setRating(5);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit review');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Your Rating</Label>
        <div className="mt-2">
          <RatingStars rating={rating} size="lg" interactive onRatingChange={setRating} />
        </div>
      </div>
      <div>
        <Label htmlFor="comment">Your Review</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this product..."
          rows={4}
          required
        />
      </div>
      <Button type="submit" disabled={createReview.isPending}>
        {createReview.isPending ? 'Submitting...' : 'Submit Review'}
      </Button>
    </form>
  );
}
