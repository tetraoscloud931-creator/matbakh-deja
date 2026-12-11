package com.matbkhdeja.app.ui;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.OrderEntity;
import com.matbkhdeja.app.data.model.Order;
import com.matbkhdeja.app.databinding.FragmentPrepBinding;
import com.matbkhdeja.app.ui.adapter.OrderAdapter;
import com.matbkhdeja.app.ui.viewmodel.AppViewModel;
import com.matbkhdeja.app.util.Booking;
import com.matbkhdeja.app.util.InAppMessage;
import com.matbkhdeja.app.util.OrderMapper;
import com.matbkhdeja.app.util.PrepPlanner;
import com.matbkhdeja.app.util.WhatsAppOrder;

import java.util.ArrayList;
import java.util.List;

public class PrepFragment extends Fragment {

    private FragmentPrepBinding binding;
    private AppViewModel viewModel;
    private OrderAdapter adapter;

    private final Handler ticker = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (adapter != null) adapter.setNow(System.currentTimeMillis());
            ticker.postDelayed(this, 30_000L);
        }
    };

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        binding = FragmentPrepBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        viewModel = new ViewModelProvider(requireActivity()).get(AppViewModel.class);

        adapter = new OrderAdapter(new OrderAdapter.Listener() {
            @Override
            public void onShare(OrderEntity order) {
                sharePlan(order);
            }

            @Override
            public void onAdvance(OrderEntity order) {
                String next = SeedData.STATUS_NEW.equals(order.status)
                        ? SeedData.STATUS_PREP
                        : SeedData.STATUS_DONE;
                viewModel.updateStatus(order.id, next);
            }

            @Override
            public void onDelete(OrderEntity order) {
                confirmDelete(order);
            }
        });
        binding.prepList.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.prepList.setAdapter(adapter);

        binding.btnPrepEmpty.setOnClickListener(target ->
                ((MainActivity) requireActivity()).selectTab(R.id.nav_menu));

        viewModel.orders().observe(getViewLifecycleOwner(), orders -> {
            List<OrderEntity> safe = orders == null ? new ArrayList<>() : orders;
            adapter.submit(safe);
            boolean empty = safe.isEmpty();
            binding.prepEmptyCard.setVisibility(empty ? View.VISIBLE : View.GONE);
            binding.prepList.setVisibility(empty ? View.GONE : View.VISIBLE);
        });
    }

    private void sharePlan(OrderEntity entity) {
        Order order = OrderMapper.toModel(entity);
        long pickup = Booking.pickupAtMillis(entity.pickupDate, entity.pickupTime);
        String message = PrepPlanner.planMessage(requireContext(), order, pickup);
        WhatsAppOrder.share(requireContext(), getString(R.string.prep_share), message);
    }

    private void confirmDelete(OrderEntity order) {
        new MaterialAlertDialogBuilder(requireContext())
                .setTitle(R.string.prep_delete)
                .setMessage(R.string.delete_order_confirm_body)
                .setNegativeButton(R.string.cancel, null)
                .setPositiveButton(R.string.confirm, (dialog, which) -> {
                    viewModel.deleteOrder(order.id);
                    InAppMessage.success(requireView(), getString(R.string.order_deleted));
                })
                .show();
    }

    @Override
    public void onResume() {
        super.onResume();
        ticker.post(tick);
    }

    @Override
    public void onPause() {
        super.onPause();
        ticker.removeCallbacks(tick);
    }

    @Override
    public void onDestroyView() {
        super.onDestroyView();
        ticker.removeCallbacks(tick);
        binding = null;
        adapter = null;
    }
}
