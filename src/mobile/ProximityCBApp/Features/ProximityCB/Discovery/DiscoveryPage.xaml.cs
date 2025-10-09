namespace ProximityCBApp.Features.ProximityCB.Discovery;

public partial class DiscoveryPage : ContentPage
{
    public DiscoveryPage(DiscoveryViewModel viewModel)
    {
        InitializeComponent();
        BindingContext = viewModel;
    }
}
